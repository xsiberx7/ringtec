package com.burteks.ai

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.nio.charset.StandardCharsets
import java.security.KeyPair
import java.security.KeyPairGenerator
import java.security.Signature
import java.security.spec.ECGenParameterSpec

class EcdsaP256SignatureVerifierTest {
    private fun keyPair(curve: String): KeyPair {
        return KeyPairGenerator.getInstance("EC").apply {
            initialize(ECGenParameterSpec(curve))
        }.generateKeyPair()
    }

    private fun sign(keyPair: KeyPair, payload: ByteArray): ByteArray {
        return Signature.getInstance("SHA256withECDSA").run {
            initSign(keyPair.private)
            update(payload)
            sign()
        }
    }

    @Test
    fun acceptsValidP256PublisherSignature() {
        val pair = keyPair("secp256r1")
        val payload = "BURTEKS signed payload".toByteArray(StandardCharsets.UTF_8)
        val signature = sign(pair, payload)
        val verifier = EcdsaP256SignatureVerifier("BURTEKS-KEY-1", pair.public.encoded)
        assertTrue(verifier.verify("BURTEKS-KEY-1", payload, signature))
    }

    @Test
    fun rejectsDifferentPublisherKeyId() {
        val pair = keyPair("secp256r1")
        val payload = "BURTEKS signed payload".toByteArray(StandardCharsets.UTF_8)
        val signature = sign(pair, payload)
        val verifier = EcdsaP256SignatureVerifier("BURTEKS-KEY-1", pair.public.encoded)
        assertFalse(verifier.verify("UNTRUSTED-KEY", payload, signature))
    }

    @Test
    fun rejectsTamperedSignature() {
        val pair = keyPair("secp256r1")
        val payload = "BURTEKS signed payload".toByteArray(StandardCharsets.UTF_8)
        val signature = sign(pair, payload)
        signature[0] = (signature[0].toInt() xor 0x01).toByte()
        val verifier = EcdsaP256SignatureVerifier("BURTEKS-KEY-1", pair.public.encoded)
        assertFalse(verifier.verify("BURTEKS-KEY-1", payload, signature))
    }

    @Test
    fun rejectsNonP256Curve() {
        val pair = keyPair("secp384r1")
        val payload = "BURTEKS signed payload".toByteArray(StandardCharsets.UTF_8)
        val signature = sign(pair, payload)
        val verifier = EcdsaP256SignatureVerifier("BURTEKS-KEY-1", pair.public.encoded)
        assertFalse(verifier.verify("BURTEKS-KEY-1", payload, signature))
    }

    @Test
    fun rejectsMalformedPublicKeyBytes() {
        val verifier = EcdsaP256SignatureVerifier("BURTEKS-KEY-1", byteArrayOf(1, 2, 3))
        assertFalse(verifier.verify("BURTEKS-KEY-1", byteArrayOf(1), byteArrayOf(1)))
    }
    @Test
    fun rejectsChangedSignedPayload() {
        val pair = keyPair("secp256r1")
        val originalPayload = "BURTEKS signed payload".toByteArray(StandardCharsets.UTF_8)
        val changedPayload = "BURTEKS altered payload".toByteArray(StandardCharsets.UTF_8)
        val signature = sign(pair, originalPayload)
        val verifier = EcdsaP256SignatureVerifier("BURTEKS-KEY-1", pair.public.encoded)
        assertFalse(verifier.verify("BURTEKS-KEY-1", changedPayload, signature))
    }

    @Test
    fun rejectsSignatureFromDifferentP256Key() {
        val trustedPair = keyPair("secp256r1")
        val otherPair = keyPair("secp256r1")
        val payload = "BURTEKS signed payload".toByteArray(StandardCharsets.UTF_8)
        val otherSignature = sign(otherPair, payload)
        val verifier = EcdsaP256SignatureVerifier("BURTEKS-KEY-1", trustedPair.public.encoded)
        assertFalse(verifier.verify("BURTEKS-KEY-1", payload, otherSignature))
    }

    @Test
    fun copiesPinnedPublicKeyBytesAtConstruction() {
        val pair = keyPair("secp256r1")
        val payload = "BURTEKS signed payload".toByteArray(StandardCharsets.UTF_8)
        val signature = sign(pair, payload)
        val publicKeyBytes = pair.public.encoded
        val verifier = EcdsaP256SignatureVerifier("BURTEKS-KEY-1", publicKeyBytes)
        publicKeyBytes[0] = (publicKeyBytes[0].toInt() xor 0x01).toByte()
        assertTrue(verifier.verify("BURTEKS-KEY-1", payload, signature))
    }

}
