package com.burteks.ai

import android.util.Base64
import org.json.JSONObject
import java.io.File
import java.security.MessageDigest

/**
 * App-provided verifier must resolve keyId only against publisher public keys
 * pinned in the application. Never trust a key delivered by the model package.
 */
internal fun interface PublisherSignatureVerifier {
    fun verify(keyId: String, signedPayload: ByteArray, signature: ByteArray): Boolean
}

/**
 * Fail-closed verification of the model bytes and publisher-signed manifest.
 * The current import flow writes no signature fields, so imported models remain
 * ineligible until a real publisher key and signed manifest are configured.
 */
internal class OfflineAiModelTrustGate(
    private val signatureVerifier: PublisherSignatureVerifier? = null
) {
    companion object {
        fun fromPinnedPublisherConfig(): OfflineAiModelTrustGate {
            return OfflineAiModelTrustGate(configuredPublisherSignatureVerifierOrNull())
        }
    }

    fun verify(modelFile: File, metadataFile: File, expectedFilename: String = modelFile.name): Boolean {
        if (!modelFile.isFile || !metadataFile.isFile || signatureVerifier == null) return false
        return try {
            val metadata = JSONObject(metadataFile.readText(Charsets.UTF_8))
            if (metadata.optInt("schemaVersion", -1) != 1 ||
                metadata.optString("signatureAlgorithm") != "SHA256withECDSA"
            ) return false
            val keyId = metadata.optString("publisherKeyId")
            val payloadText = metadata.optString("signedManifestPayload")
            val signatureText = metadata.optString("publisherSignatureBase64")
            if (keyId.isBlank() || payloadText.isBlank() || signatureText.isBlank()) return false

            val payloadBytes = payloadText.toByteArray(Charsets.UTF_8)
            val signatureBytes = Base64.decode(signatureText, Base64.NO_WRAP)
            val payload = JSONObject(payloadText)
            val payloadSchemaVersion = payload.optInt("schemaVersion", -1)
            val payloadSignerId = payload.optString("signerId")
            val manifestFilename = payload.optString("filename")
            val expectedSha256 = payload.optString("sha256")
            val expectedBytes = payload.optLong("bytes", -1L)
            val version = payload.optString("version")
            val sourceUrl = android.net.Uri.parse(payload.optString("sourceUrl"))
            if (payloadSchemaVersion != 1 ||
                payloadSignerId != keyId ||
                manifestFilename != expectedFilename ||
                !expectedSha256.matches(Regex("[a-f0-9]{64}")) ||
                expectedBytes <= 0L ||
                expectedBytes != modelFile.length() ||
                version.isBlank() || version.length > 80 ||
                sourceUrl.scheme != "https" || sourceUrl.host.isNullOrBlank() ||
                !sourceUrl.userInfo.isNullOrBlank()
            ) return false

            val digest = MessageDigest.getInstance("SHA-256")
            modelFile.inputStream().buffered().use { input ->
                val buffer = ByteArray(1024 * 1024)
                while (true) {
                    val count = input.read(buffer)
                    if (count < 0) break
                    digest.update(buffer, 0, count)
                }
            }
            val actualSha256 = digest.digest().joinToString("") { "%02x".format(it) }
            actualSha256 == expectedSha256 &&
                signatureVerifier.verify(keyId, payloadBytes, signatureBytes)
        } catch (_: Exception) {
            false
        }
    }
}
