package com.burteks.ai

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.ByteArrayInputStream
import java.io.File
import java.io.InputStream
import java.net.URL
import java.nio.file.Files
import java.security.Principal
import java.security.cert.Certificate
import java.util.concurrent.atomic.AtomicBoolean
import javax.net.ssl.HttpsURLConnection

class PinnedOfflineModelDownloaderTest {
    private fun resumeMetadataJson(sourceUrl: String) = JSONObject()
        .put("schemaVersion", 1)
        .put("sourceUrl", sourceUrl)
        .put("artifactVersion", PinnedOfflineModelArtifact.VERSION)
        .put("expectedBytes", PinnedOfflineModelArtifact.BYTE_COUNT)
        .put("expectedSha256", PinnedOfflineModelArtifact.SHA256)
        .toString()

    @Test
    fun rejectsUnlistedHostBeforeOpeningNetworkConnection() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            var connectionOpened = false
            val downloader = PinnedOfflineModelDownloader {
                connectionOpened = true
                throw AssertionError("Network must not be opened for an unlisted host.")
            }
            try {
                downloader.download(
                    "https://untrusted.example.net/model.litertlm",
                    setOf("downloads.example.org"),
                    File(directory, "model.part"),
                    AtomicBoolean(false)
                )
                throw AssertionError("Unlisted host should be rejected.")
            } catch (_: IllegalArgumentException) {
                // Expected fail-closed result.
            }
            assertFalse(connectionOpened)
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun cancellationPreservesPartialFileOnlyWhenResumeMetadataMatches() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val sourceUrl = "https://downloads.example.org/model.litertlm"
            val staging = File(directory, "model.part")
            val metadata = File(directory, "model.part.meta")
            staging.writeBytes(byteArrayOf(1, 2, 3, 4))
            metadata.writeText(resumeMetadataJson(sourceUrl), Charsets.UTF_8)

            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Cancelled download must stop before opening a connection.")
            }
            try {
                downloader.download(
                    sourceUrl,
                    setOf("downloads.example.org"),
                    staging,
                    AtomicBoolean(true)
                )
                throw AssertionError("Cancellation should be reported.")
            } catch (_: PinnedOfflineModelDownloader.DownloadCancelledException) {
                // Expected; resumable partial remains in private staging.
            }

            assertTrue(staging.isFile)
            assertTrue(staging.length() == 4L)
            assertTrue(metadata.isFile)
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun sourceChangeDiscardsOldPartialBeforeStartingNewDownload() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val oldSource = "https://downloads.example.org/old-model.litertlm"
            val newSource = "https://downloads.example.org/new-model.litertlm"
            val staging = File(directory, "model.part")
            val metadata = File(directory, "model.part.meta")
            staging.writeBytes(byteArrayOf(1, 2, 3, 4))
            metadata.writeText(resumeMetadataJson(oldSource), Charsets.UTF_8)

            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Cancelled download must stop before opening a connection.")
            }
            try {
                downloader.download(
                    newSource,
                    setOf("downloads.example.org"),
                    staging,
                    AtomicBoolean(true)
                )
                throw AssertionError("Cancellation should be reported.")
            } catch (_: PinnedOfflineModelDownloader.DownloadCancelledException) {
                // Expected after old partial state is discarded.
            }

            assertFalse(staging.exists())
            assertTrue(metadata.isFile)
            assertTrue(metadata.readText(Charsets.UTF_8).contains(newSource))
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun oversizedPartialIsDiscardedBeforeAnyNetworkRequest() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val sourceUrl = "https://downloads.example.org/model.litertlm"
            val staging = File(directory, "model.part")
            val metadata = File(directory, "model.part.meta")
            staging.writeBytes(byteArrayOf(1, 2, 3, 4))
            metadata.writeText(resumeMetadataJson(sourceUrl), Charsets.UTF_8)
            java.io.RandomAccessFile(staging, "rw").use {
                it.setLength(PinnedOfflineModelArtifact.BYTE_COUNT + 1L)
            }

            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Cancelled download must stop before opening a connection.")
            }
            try {
                downloader.download(
                    sourceUrl,
                    setOf("downloads.example.org"),
                    staging,
                    AtomicBoolean(true)
                )
                throw AssertionError("Cancellation should be reported.")
            } catch (_: PinnedOfflineModelDownloader.DownloadCancelledException) {
                // Oversized stale partial is discarded before cancellation is observed.
            }

            assertFalse(staging.exists())
            assertTrue(metadata.isFile)
            assertTrue(metadata.readText(Charsets.UTF_8).contains(sourceUrl))
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun malformedResumeMetadataCannotAuthorizeExistingPartial() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val sourceUrl = "https://downloads.example.org/model.litertlm"
            val staging = File(directory, "model.part")
            val metadata = File(directory, "model.part.meta")
            staging.writeBytes(byteArrayOf(9, 8, 7, 6))
            metadata.writeText("{not-json", Charsets.UTF_8)

            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Cancelled download must stop before opening a connection.")
            }
            try {
                downloader.download(
                    sourceUrl,
                    setOf("downloads.example.org"),
                    staging,
                    AtomicBoolean(true)
                )
                throw AssertionError("Cancellation should be reported.")
            } catch (_: PinnedOfflineModelDownloader.DownloadCancelledException) {
                // Invalid metadata invalidates the old partial before the request.
            }

            assertFalse(staging.exists())
            assertTrue(metadata.isFile)
            assertTrue(metadata.readText(Charsets.UTF_8).contains(sourceUrl))
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun validResumeResponseUsesRangeAndAppendsOnlyTheValidatedSegment() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val sourceUrl = "https://downloads.example.org/model.litertlm"
            val staging = File(directory, "model.part")
            staging.writeBytes(byteArrayOf(1, 2, 3, 4))
            File(directory, "model.part.meta").writeText(resumeMetadataJson(sourceUrl), Charsets.UTF_8)

            lateinit var fake: FakeHttpsConnection
            val downloader = PinnedOfflineModelDownloader { url ->
                FakeHttpsConnection(
                    url,
                    206,
                    mapOf(
                        "Content-Length" to (PinnedOfflineModelArtifact.BYTE_COUNT - 4L).toString(),
                        "Content-Range" to "bytes 4-${PinnedOfflineModelArtifact.BYTE_COUNT - 1L}/${PinnedOfflineModelArtifact.BYTE_COUNT}"
                    ),
                    byteArrayOf(5, 6)
                ).also { fake = it }
            }

            try {
                downloader.download(
                    sourceUrl,
                    setOf("downloads.example.org"),
                    staging,
                    AtomicBoolean(false)
                )
                throw AssertionError("A deliberately short response must not be accepted as a complete model.")
            } catch (error: IllegalStateException) {
                assertTrue(error.message.orEmpty().contains("eksik"))
            }

            assertEquals("bytes=4-", fake.getRequestProperty("Range"))
            assertTrue(staging.readBytes().contentEquals(byteArrayOf(1, 2, 3, 4, 5, 6)))
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun redirectToUnlistedHostIsRejectedWithoutFollowingIt() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            var openedConnections = 0
            val downloader = PinnedOfflineModelDownloader { url ->
                openedConnections += 1
                FakeHttpsConnection(
                    url,
                    302,
                    mapOf("Location" to "https://untrusted.example.net/model.litertlm"),
                    byteArrayOf()
                )
            }

            try {
                downloader.download(
                    "https://downloads.example.org/model.litertlm",
                    setOf("downloads.example.org"),
                    File(directory, "model.part"),
                    AtomicBoolean(false)
                )
                throw AssertionError("An unlisted redirect target must be rejected.")
            } catch (_: SecurityException) {
                // Expected fail-closed redirect handling.
            }

            assertEquals(1, openedConnections)
        } finally {
            directory.deleteRecursively()
        }
    }

    private open class FakeHttpsConnection(
        url: URL,
        private val status: Int,
        private val headers: Map<String, String>,
        private val body: ByteArray
    ) : HttpsURLConnection(url) {
        override fun connect() = Unit
        override fun disconnect() = Unit
        override fun usingProxy(): Boolean = false
        override fun getResponseCode(): Int = status
        override fun getHeaderField(name: String?): String? =
            headers.entries.firstOrNull { it.key.equals(name, ignoreCase = true) }?.value
        override fun getInputStream(): InputStream = ByteArrayInputStream(body)
        override fun getCipherSuite(): String = "TLS_FAKE"
        override fun getLocalCertificates(): Array<Certificate>? = null
        override fun getServerCertificates(): Array<Certificate> = emptyArray()
        override fun getPeerPrincipal(): Principal? = null
        override fun getLocalPrincipal(): Principal? = null
    }

    @Test
    fun fullResponseAfterResumeRequestRestartsFromZeroInsteadOfAppending() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val sourceUrl = "https://downloads.example.org/model.litertlm"
            val staging = File(directory, "model.part")
            staging.writeBytes(byteArrayOf(1, 2, 3, 4))
            File(directory, "model.part.meta").writeText(resumeMetadataJson(sourceUrl), Charsets.UTF_8)
            lateinit var fake: FakeHttpsConnection
            val downloader = PinnedOfflineModelDownloader { url ->
                FakeHttpsConnection(
                    url,
                    200,
                    mapOf("Content-Length" to PinnedOfflineModelArtifact.BYTE_COUNT.toString()),
                    byteArrayOf(8, 9)
                ).also { fake = it }
            }

            try {
                downloader.download(
                    sourceUrl,
                    setOf("downloads.example.org"),
                    staging,
                    AtomicBoolean(false)
                )
                throw AssertionError("Short full response must not be accepted.")
            } catch (error: IllegalStateException) {
                assertTrue(error.message.orEmpty().contains("eksik"))
            }

            assertEquals("bytes=4-", fake.getRequestProperty("Range"))
            assertTrue("HTTP 200 fallback must truncate the old partial before writing.", 
                staging.readBytes().contentEquals(byteArrayOf(8, 9)))
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun compressedResponseIsRejectedBeforeWritingAnyBodyBytes() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val sourceUrl = "https://downloads.example.org/model.litertlm"
            val staging = File(directory, "model.part")
            staging.writeBytes(byteArrayOf(1, 2, 3))
            File(directory, "model.part.meta").writeText(resumeMetadataJson(sourceUrl), Charsets.UTF_8)
            var bodyOpened = false
            val downloader = PinnedOfflineModelDownloader { url ->
                object : FakeHttpsConnection(
                    url,
                    200,
                    mapOf(
                        "Content-Length" to PinnedOfflineModelArtifact.BYTE_COUNT.toString(),
                        "Content-Encoding" to "gzip"
                    ),
                    byteArrayOf(7, 7)
                ) {
                    override fun getInputStream(): InputStream {
                        bodyOpened = true
                        return super.getInputStream()
                    }
                }
            }

            try {
                downloader.download(
                    sourceUrl,
                    setOf("downloads.example.org"),
                    staging,
                    AtomicBoolean(false)
                )
                throw AssertionError("Compressed model response must be rejected.")
            } catch (_: SecurityException) {
                // Expected: only identity-encoded artifact bytes are accepted.
            }

            assertFalse(bodyOpened)
            assertTrue(staging.readBytes().contentEquals(byteArrayOf(1, 2, 3)))
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun cancellationDuringStreamingKeepsOnlyTheReceivedPartialForResume() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val sourceUrl = "https://downloads.example.org/model.litertlm"
            val staging = File(directory, "model.part")
            val cancelled = AtomicBoolean(false)
            val body = object : InputStream() {
                private var sent = false
                override fun read(): Int {
                    if (sent) return -1
                    sent = true
                    cancelled.set(true)
                    return 42
                }
            }
            val downloader = PinnedOfflineModelDownloader { url ->
                object : FakeHttpsConnection(
                    url,
                    200,
                    mapOf("Content-Length" to PinnedOfflineModelArtifact.BYTE_COUNT.toString()),
                    byteArrayOf()
                ) {
                    override fun getInputStream(): InputStream = body
                }
            }

            try {
                downloader.download(
                    sourceUrl,
                    setOf("downloads.example.org"),
                    staging,
                    cancelled
                )
                throw AssertionError("Cancellation during streaming must be reported.")
            } catch (_: PinnedOfflineModelDownloader.DownloadCancelledException) {
                // Expected: the received prefix is retained in staging.
            }

            assertTrue(staging.isFile)
            assertTrue(staging.readBytes().contentEquals(byteArrayOf(42)))
            assertTrue(File(directory, "model.part.meta").isFile)
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun resumeMetadataReaderRejectsOversizedFileWhileReading() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val metadata = File(directory, "model.part.meta")
            metadata.writeBytes(ByteArray(16 * 1024 + 1) { 0x20 })
            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Metadata read must not open network.")
            }
            assertEquals(null, downloader.readResumeMetadataBounded(metadata))
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun resumeMetadataReaderAcceptsSmallValidMetadata() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val metadata = File(directory, "model.part.meta")
            val expected = resumeMetadataJson("https://downloads.example.org/model.litertlm")
            metadata.writeText(expected, Charsets.UTF_8)
            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Metadata read must not open network.")
            }
            assertEquals(expected, downloader.readResumeMetadataBounded(metadata))
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun verifiedArtifactMetadataUsesTheExactTrustGateContract() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val model = File(directory, PinnedOfflineModelArtifact.FILE_NAME)
            model.writeBytes(byteArrayOf(1, 2, 3))
            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Metadata publication must not open network.")
            }

            try {
                downloader.writeVerifiedArtifactMetadata(model)
                throw AssertionError("Wrong-sized model must not receive trusted metadata.")
            } catch (_: IllegalArgumentException) {
                // Expected fail-closed behavior.
            }
            assertFalse(File(directory, "model-integrity.json").exists())
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun verifiedArtifactMetadataRejectsWrongFilename() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val model = File(directory, "renamed-model.litertlm")
            model.writeBytes(byteArrayOf(1, 2, 3))
            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Metadata publication must not open network.")
            }

            try {
                downloader.writeVerifiedArtifactMetadata(model)
                throw AssertionError("Renamed model must not receive trusted metadata.")
            } catch (_: IllegalArgumentException) {
                // Expected fail-closed behavior.
            }
            assertFalse(File(directory, "model-integrity.json").exists())
        } finally {
            directory.deleteRecursively()
        }
    }

    @Test
    fun promotionRejectsIncompleteStagingWithoutReplacingInstalledModel() {
        val directory = Files.createTempDirectory("texora-downloader-test").toFile()
        try {
            val staging = File(directory, ".model.part")
            val installed = File(directory, PinnedOfflineModelArtifact.FILE_NAME)
            staging.writeBytes(byteArrayOf(1, 2, 3))
            installed.writeBytes(byteArrayOf(9, 8, 7))
            val downloader = PinnedOfflineModelDownloader {
                throw AssertionError("Promotion must not open network.")
            }

            try {
                downloader.promoteVerifiedArtifact(staging)
                throw AssertionError("Incomplete staging file must not be promoted.")
            } catch (_: IllegalArgumentException) {
                // Expected fail-closed result.
            }

            assertTrue(staging.isFile)
            assertEquals(byteArrayOf(1, 2, 3).toList(), staging.readBytes().toList())
            assertEquals(byteArrayOf(9, 8, 7).toList(), installed.readBytes().toList())
            assertFalse(File(directory, "model-integrity.json").exists())
        } finally {
            directory.deleteRecursively()
        }
    }

}
