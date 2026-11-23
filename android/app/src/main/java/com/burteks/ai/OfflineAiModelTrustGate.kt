package com.burteks.ai

import org.json.JSONObject
import java.io.File
import java.io.ByteArrayOutputStream
import java.net.URI
import java.security.MessageDigest

/**
 * App-provided verifier must resolve keyId only against publisher public keys
 * pinned in the application. Never trust a key delivered by the model package.
 */
internal fun interface PublisherSignatureVerifier {
    fun verify(keyId: String, signedPayload: ByteArray, signatureBase64: String): Boolean
}

/**
 * Fail-closed model verification. The selected release artifact is accepted
 * only when its bytes match the SHA-256 and size pinned in the app. A separate
 * publisher-signature path remains available for explicitly configured keys.
 */
internal class OfflineAiModelTrustGate(
    private val signatureVerifier: PublisherSignatureVerifier? = null
) {
    companion object {
        private const val MAX_METADATA_BYTES = 64 * 1024L
        private const val MAX_SIGNED_PAYLOAD_CHARS = 8 * 1024
        private const val MAX_SIGNATURE_CHARS = 1024
        private const val MAX_MODEL_BYTES = 1_500_000_000L

        private fun readMetadataBounded(file: File): String? {
            val output = ByteArrayOutputStream()
            file.inputStream().buffered().use { input ->
                val buffer = ByteArray(4096)
                var total = 0
                while (true) {
                    val count = input.read(buffer)
                    if (count < 0) break
                    total += count
                    if (total > MAX_METADATA_BYTES) return null
                    output.write(buffer, 0, count)
                }
            }
            return output.toByteArray().toString(Charsets.UTF_8)
        }

        fun fromPinnedPublisherConfig(): OfflineAiModelTrustGate {
            return OfflineAiModelTrustGate(configuredPublisherSignatureVerifierOrNull())
        }
    }

    fun verify(modelFile: File, metadataFile: File, expectedFilename: String = modelFile.name): Boolean {
        if (!modelFile.isFile || !metadataFile.isFile) return false
        if (metadataFile.length() <= 0L || metadataFile.length() > MAX_METADATA_BYTES) return false
        if (PinnedOfflineModelArtifact.verify(modelFile, metadataFile, expectedFilename)) return true
        if (signatureVerifier == null) return false
        val initialModelBytes = modelFile.length()
        if (initialModelBytes <= 0L || initialModelBytes > MAX_MODEL_BYTES) return false
        return try {
            val metadataText = readMetadataBounded(metadataFile) ?: return false
            val metadata = JSONObject(metadataText)
            if (metadata.optInt("schemaVersion", -1) != 1 ||
                metadata.optString("signatureAlgorithm") != "SHA256withECDSA"
            ) return false
            val keyId = metadata.optString("publisherKeyId")
            val payloadText = metadata.optString("signedManifestPayload")
            val signatureText = metadata.optString("publisherSignatureBase64")
            if (keyId.isBlank() || payloadText.isBlank() || payloadText.length > MAX_SIGNED_PAYLOAD_CHARS ||
                signatureText.isBlank() || signatureText.length > MAX_SIGNATURE_CHARS ||
                !signatureText.matches(Regex("[A-Za-z0-9+/]+={0,2}"))) return false

            val payloadBytes = payloadText.toByteArray(Charsets.UTF_8)
            val payload = JSONObject(payloadText)
            val payloadSchemaVersion = payload.optInt("schemaVersion", -1)
            val payloadSignerId = payload.optString("signerId")
            val manifestFilename = payload.optString("filename")
            val expectedSha256 = payload.optString("sha256")
            val expectedBytes = payload.optLong("bytes", -1L)
            val version = payload.optString("version")
            val sourceUrl = URI(payload.optString("sourceUrl"))
            if (payloadSchemaVersion != 1 ||
                payloadSignerId != keyId ||
                manifestFilename != expectedFilename ||
                !expectedSha256.matches(Regex("[a-f0-9]{64}")) ||
                expectedBytes <= 0L ||
                expectedBytes != modelFile.length() ||
                version.isBlank() || version.length > 80 ||
                sourceUrl.scheme != "https" || sourceUrl.host.isNullOrBlank() ||
                sourceUrl.userInfo != null
            ) return false

            val digest = MessageDigest.getInstance("SHA-256")
            var hashedBytes = 0L
            modelFile.inputStream().buffered().use { input ->
                val buffer = ByteArray(1024 * 1024)
                while (true) {
                    val count = input.read(buffer)
                    if (count < 0) break
                    hashedBytes += count.toLong()
                    if (hashedBytes > MAX_MODEL_BYTES || hashedBytes > initialModelBytes) return false
                    digest.update(buffer, 0, count)
                }
            }
            val actualSha256 = digest.digest().joinToString("") { "%02x".format(it) }
            actualSha256 == expectedSha256 &&
                hashedBytes == initialModelBytes &&
                hashedBytes == expectedBytes &&
                modelFile.length() == initialModelBytes &&
                metadataFile.length() <= MAX_METADATA_BYTES &&
                signatureVerifier.verify(keyId, payloadBytes, signatureText) &&
                readMetadataBounded(metadataFile) == metadataText
        } catch (_: Exception) {
            false
        }
    }
}
