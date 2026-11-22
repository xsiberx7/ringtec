package com.burteks.ai

import android.util.Base64
import java.security.KeyFactory
import java.security.Signature
import java.security.interfaces.ECPublicKey
import java.security.spec.X509EncodedKeySpec

/**
 * Verifies SHA256withECDSA signatures against the public key embedded by the
 * release build. The matching private signing key must never be shipped.
 */
internal class PinnedEcdsaPublisherSignatureVerifier : PublisherSignatureVerifier {
    override fun verify(keyId: String, signedPayload: ByteArray, signatureBase64: String): Boolean {
        val pinnedKeyId = BuildConfig.BURTEKS_MODEL_PUBLISHER_KEY_ID
        val publicKeyBase64 = BuildConfig.BURTEKS_MODEL_PUBLISHER_PUBLIC_KEY_DER_BASE64
        if (pinnedKeyId.isBlank() || publicKeyBase64.isBlank() || keyId != pinnedKeyId) return false

        return try {
            val publicKeyBytes = Base64.decode(publicKeyBase64, Base64.NO_WRAP)
            val signatureBytes = Base64.decode(signatureBase64, Base64.NO_WRAP)
            EcdsaP256SignatureVerifier(pinnedKeyId, publicKeyBytes)
                .verify(keyId, signedPayload, signatureBytes)
        } catch (_: Exception) {
            false
        }
    }
}

internal fun configuredPublisherSignatureVerifierOrNull(): PublisherSignatureVerifier? {
    return if (
        BuildConfig.BURTEKS_MODEL_PUBLISHER_KEY_ID.isBlank() ||
        BuildConfig.BURTEKS_MODEL_PUBLISHER_PUBLIC_KEY_DER_BASE64.isBlank()
    ) null else PinnedEcdsaPublisherSignatureVerifier()
}
