package com.burteks.ai

import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class PinnedOfflineModelArtifactTest {
    @Test
    fun acceptsOnlyTheReleasePinnedDigestAndExactByteCount() {
        assertTrue(
            PinnedOfflineModelArtifact.matchesDigest(
                PinnedOfflineModelArtifact.SHA256,
                PinnedOfflineModelArtifact.BYTE_COUNT
            )
        )
    }

    @Test
    fun rejectsDifferentDigestOrByteCount() {
        assertFalse(
            PinnedOfflineModelArtifact.matchesDigest(
                "0".repeat(64),
                PinnedOfflineModelArtifact.BYTE_COUNT
            )
        )
        assertFalse(
            PinnedOfflineModelArtifact.matchesDigest(
                PinnedOfflineModelArtifact.SHA256,
                PinnedOfflineModelArtifact.BYTE_COUNT - 1
            )
        )
    }

    @Test
    fun metadataPinsImmutableUpstreamRevisionAndLicense() {
        val metadata = PinnedOfflineModelArtifact.createMetadata()
        assertTrue(metadata.getString("sourceUrl").contains(PinnedOfflineModelArtifact.VERSION))
        assertTrue(metadata.getString("sourceUrl").startsWith("https://huggingface.co/litert-community/"))
        assertTrue(metadata.getString("license") == "Apache-2.0")
        assertTrue(metadata.getString("verificationMode") == "PINNED_ARTIFACT_SHA256")
    }
    @Test
    fun rejectsOversizedMetadataBeforeParsing() {
        val directory = java.nio.file.Files.createTempDirectory("burteks-pinned-metadata-").toFile()
        try {
            val metadata = java.io.File(directory, "model-integrity.json")
            metadata.writeBytes(ByteArray(64 * 1024 + 1) { 0x20 })
            assertNull(PinnedOfflineModelArtifact.readMetadataBounded(metadata))
        } finally {
            directory.deleteRecursively()
        }
    }

}
