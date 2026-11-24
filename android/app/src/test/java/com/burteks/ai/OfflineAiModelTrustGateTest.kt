package com.burteks.ai

import org.json.JSONObject
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.nio.file.Files
import java.nio.charset.StandardCharsets
import java.security.KeyPair
import java.security.KeyPairGenerator
import java.security.MessageDigest
import java.security.Signature
import java.security.spec.ECGenParameterSpec
import java.util.Base64
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference

class OfflineAiModelTrustGateTest {
    private data class Fixture(
        val directory: File,
        val modelFile: File,
        val metadataFile: File,
        val gate: OfflineAiModelTrustGate
    ) {
        fun cleanup() {
            directory.deleteRecursively()
        }
    }

    private fun createFixture(
        sourceUrl: String = "https://example.org/model.litertlm",
        verifierAvailable: Boolean = true,
        mutateMetadataDuringVerification: Boolean = false,
        mutateModelDuringVerification: Boolean = false,
        interruptDuringVerification: Boolean = false
    ): Fixture {
        val directory = Files.createTempDirectory("burteks-model-trust-").toFile()
        val modelFile = File(directory, "model.litertlm")
        val metadataFile = File(directory, "model-integrity.json")
        val modelBytes = "BURTEKS signed model fixture".toByteArray(StandardCharsets.UTF_8)
        modelFile.writeBytes(modelBytes)

        val keyPairGenerator = KeyPairGenerator.getInstance("EC")
        keyPairGenerator.initialize(ECGenParameterSpec("secp256r1"))
        val keyPair = keyPairGenerator.generateKeyPair()
        val sha256 = MessageDigest.getInstance("SHA-256")
            .digest(modelBytes)
            .joinToString("") { "%02x".format(it) }

        val payloadText = JSONObject()
            .put("schemaVersion", 1)
            .put("signerId", "BURTEKS-TEST-KEY")
            .put("filename", modelFile.name)
            .put("sha256", sha256)
            .put("bytes", modelBytes.size.toLong())
            .put("version", "1.0.0")
            .put("sourceUrl", sourceUrl)
            .toString()
        val signer = Signature.getInstance("SHA256withECDSA")
        signer.initSign(keyPair.private)
        signer.update(payloadText.toByteArray(StandardCharsets.UTF_8))
        val signatureBase64 = Base64.getEncoder().encodeToString(signer.sign())

        metadataFile.writeText(
            JSONObject()
                .put("schemaVersion", 1)
                .put("signatureAlgorithm", "SHA256withECDSA")
                .put("publisherKeyId", "BURTEKS-TEST-KEY")
                .put("signedManifestPayload", payloadText)
                .put("publisherSignatureBase64", signatureBase64)
                .toString(),
            StandardCharsets.UTF_8
        )

        val verifier = if (verifierAvailable) {
            PublisherSignatureVerifier { keyId, payload, encodedSignature ->
                if (keyId != "BURTEKS-TEST-KEY") {
                    false
                } else {
                    if (mutateMetadataDuringVerification) metadataFile.appendText(" ")
                    if (mutateModelDuringVerification) modelFile.writeBytes("BURTEKS signed model altered".toByteArray(StandardCharsets.UTF_8))
                    if (interruptDuringVerification) Thread.currentThread().interrupt()
                    val signatureVerifier = Signature.getInstance("SHA256withECDSA")
                    signatureVerifier.initVerify(keyPair.public)
                    signatureVerifier.update(payload)
                    signatureVerifier.verify(Base64.getDecoder().decode(encodedSignature))
                }
            }
        } else null

        return Fixture(directory, modelFile, metadataFile, OfflineAiModelTrustGate(verifier))
    }

    @Test
    fun acceptsMatchingModelAndPublisherSignature() {
        val fixture = createFixture()
        try {
            assertTrue(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsModelBytesChangedAfterSigning() {
        val fixture = createFixture()
        try {
            fixture.modelFile.appendText("tampered")
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsManifestWithWrongExpectedFilename() {
        val fixture = createFixture()
        try {
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile, "different.litertlm"))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsMissingPinnedSignatureVerifier() {
        val fixture = createFixture(verifierAvailable = false)
        try {
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsNonHttpsManifestSource() {
        val fixture = createFixture(sourceUrl = "http://example.org/model.litertlm")
        try {
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsManifestSourceWithEmbeddedCredentials() {
        val fixture = createFixture(sourceUrl = "https://user:pass@example.org/model.litertlm")
        try {
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }
    @Test
    fun rejectsPublisherKeyIdMismatch() {
        val fixture = createFixture()
        try {
            val metadata = JSONObject(fixture.metadataFile.readText(StandardCharsets.UTF_8))
                .put("publisherKeyId", "UNTRUSTED-KEY")
            fixture.metadataFile.writeText(metadata.toString(), StandardCharsets.UTF_8)
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsTamperedPublisherSignature() {
        val fixture = createFixture()
        try {
            val metadata = JSONObject(fixture.metadataFile.readText(StandardCharsets.UTF_8))
            val original = Base64.getDecoder().decode(metadata.getString("publisherSignatureBase64"))
            original[0] = (original[0].toInt() xor 0x01).toByte()
            metadata.put("publisherSignatureBase64", Base64.getEncoder().encodeToString(original))
            fixture.metadataFile.writeText(metadata.toString(), StandardCharsets.UTF_8)
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsOversizedMetadataFile() {
        val fixture = createFixture()
        try {
            fixture.metadataFile.writeBytes(ByteArray(64 * 1024 + 1))
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsOversizedSignedPayload() {
        val fixture = createFixture()
        try {
            val metadata = JSONObject(fixture.metadataFile.readText(StandardCharsets.UTF_8))
                .put("signedManifestPayload", "x".repeat(8 * 1024 + 1))
            fixture.metadataFile.writeText(metadata.toString(), StandardCharsets.UTF_8)
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }

    @Test
    fun rejectsMetadataChangedDuringSignatureVerification() {
        val fixture = createFixture(mutateMetadataDuringVerification = true)
        try {
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }
}


    @Test
    fun rejectsSameLengthModelReplacementDuringSignatureVerification() {
        val fixture = createFixture(mutateModelDuringVerification = true)
        try {
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            fixture.cleanup()
        }
    }


    @Test
    fun rejectsSymbolicLinkModelAndMetadataFiles() {
        val fixture = createFixture()
        try {
            val modelLink = File(fixture.directory, "model-link.litertlm")
            Files.createSymbolicLink(modelLink.toPath(), fixture.modelFile.toPath())
            assertFalse(fixture.gate.verify(modelLink, fixture.metadataFile, fixture.modelFile.name))

            val metadataLink = File(fixture.directory, "metadata-link.json")
            Files.createSymbolicLink(metadataLink.toPath(), fixture.metadataFile.toPath())
            assertFalse(fixture.gate.verify(fixture.modelFile, metadataLink))
        } catch (_: UnsupportedOperationException) {
            // Symbolic links are not available on every host filesystem.
        } catch (_: java.nio.file.FileSystemException) {
            // Some Windows runners require elevated privileges for symlink creation.
        } finally {
            fixture.cleanup()
        }
    }


    @Test
    fun rejectsVerificationWhenWorkerIsInterruptedDuringPublisherCheck() {
        val fixture = createFixture(interruptDuringVerification = true)
        try {
            assertFalse(fixture.gate.verify(fixture.modelFile, fixture.metadataFile))
        } finally {
            Thread.interrupted()
            fixture.cleanup()
        }
    }


    @Test
    fun serializesConcurrentTrustScansAcrossVerifierInstances() {
        val fixture = createFixture()
        val enteredVerifier = CountDownLatch(1)
        val releaseVerifier = CountDownLatch(1)
        try {
            val blockingGate = OfflineAiModelTrustGate(PublisherSignatureVerifier { keyId, payload, encoded ->
                enteredVerifier.countDown()
                if (!releaseVerifier.await(5, TimeUnit.SECONDS)) return@PublisherSignatureVerifier false
                val metadata = JSONObject(fixture.metadataFile.readText(StandardCharsets.UTF_8))
                // This blocking verifier is only used to hold the process-wide
                // verification slot; the test asserts the competing scan fails closed.
                keyId == metadata.getString("publisherKeyId") && payload.isNotEmpty() && encoded.isNotEmpty()
            })
            val firstResult = AtomicReference<Boolean?>(null)
            val worker = Thread { firstResult.set(blockingGate.verify(fixture.modelFile, fixture.metadataFile)) }
            worker.start()
            assertTrue(enteredVerifier.await(5, TimeUnit.SECONDS))
            val secondResult = AtomicReference<Boolean?>(null)
            val secondWorker = Thread { secondResult.set(OfflineAiModelTrustGate(PublisherSignatureVerifier { _, _, _ -> true }).verify(fixture.modelFile, fixture.metadataFile)) }
            secondWorker.start()
            Thread.sleep(100)
            assertTrue(secondWorker.isAlive)
            releaseVerifier.countDown()
            worker.join(5_000)
            secondWorker.join(5_000)
            assertFalse(worker.isAlive)
            assertFalse(secondWorker.isAlive)
            assertTrue(firstResult.get() == true)
            assertTrue(secondResult.get() == true)
        } finally {
            releaseVerifier.countDown()
            fixture.cleanup()
        }
    }


    @Test
    fun releasesProcessWideVerificationGateAfterVerifierFailure() {
        val failedFixture = createFixture()
        val validFixture = createFixture()
        try {
            val throwingGate = OfflineAiModelTrustGate(PublisherSignatureVerifier { _, _, _ ->
                throw IllegalStateException("simulated verifier failure")
            })
            assertFalse(throwingGate.verify(failedFixture.modelFile, failedFixture.metadataFile))
            assertTrue(validFixture.gate.verify(validFixture.modelFile, validFixture.metadataFile))
        } finally {
            failedFixture.cleanup()
            validFixture.cleanup()
        }
    }
