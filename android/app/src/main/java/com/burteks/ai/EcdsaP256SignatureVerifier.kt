package com.burteks.ai

import java.security.KeyFactory
import java.security.Signature
import java.security.interfaces.ECPublicKey
import java.security.spec.X509EncodedKeySpec

/**
 * Pure-JVM verification core. Android-specific Base64 decoding stays in the
 * pinned configuration adapter so this cryptographic boundary can be unit-tested.
 */
internal class EcdsaP256SignatureVerifier(
    private val trustedKeyId: String,
    publicKeyDer: ByteArray
) {
    private val pinnedPublicKeyDer = publicKeyDer.copyOf()

    fun verify(keyId: String, signedPayload: ByteArray, signatureBytes: ByteArray): Boolean {
        if (trustedKeyId.isBlank() || keyId != trustedKeyId || signatureBytes.isEmpty()) return false
        return try {
            val publicKey = KeyFactory.getInstance("EC")
                .generatePublic(X509EncodedKeySpec(pinnedPublicKeyDer)) as? ECPublicKey
                ?: return false
            if (publicKey.params.order.bitLength() != 256) return false

            val verifier = Signature.getInstance("SHA256withECDSA")
            verifier.initVerify(publicKey)
            verifier.update(signedPayload)
            verifier.verify(signatureBytes)
        } catch (_: Exception) {
            false
        }
    }
}
