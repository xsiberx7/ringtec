package com.burteks.ai

import android.system.Os

import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.atomic.AtomicBoolean
import javax.net.ssl.HttpsURLConnection

/**
 * Explicitly invoked, app-controlled downloader for the pinned offline model.
 *
 * This class has no default URL or host allowlist. The caller must provide a
 * reviewed source URL and exact-host allowlist. It is not wired to the UI yet.
 */
internal class PinnedOfflineModelDownloader(
    private val connectionFactory: (URL) -> HttpsURLConnection = {
        it.openConnection() as HttpsURLConnection
    },
    private val storageAvailableBytes: (File) -> Long = { it.usableSpace },
    private val atomicRename: (File, File) -> Unit = { source, destination ->
        Os.rename(source.absolutePath, destination.absolutePath)
    }
) {
    fun download(
        sourceUrl: String,
        allowedHosts: Set<String>,
        stagingFile: File,
        cancelled: AtomicBoolean,
        onProgress: (downloadedBytes: Long, totalBytes: Long) -> Unit = { _, _ -> }
    ): File {
        val parent = stagingFile.absoluteFile.parentFile
            ?: throw IllegalArgumentException("Model geçici klasörü bulunamadı.")
        if (!parent.isDirectory && !parent.mkdirs()) {
            throw IllegalStateException("Model geçici klasörü oluşturulamadı.")
        }
        return withArtifactDownloadLock(parent) {
            downloadLocked(sourceUrl, allowedHosts, stagingFile, cancelled, onProgress)
        }
    }

    private fun downloadLocked(
        sourceUrl: String,
        allowedHosts: Set<String>,
        stagingFile: File,
        cancelled: AtomicBoolean,
        onProgress: (downloadedBytes: Long, totalBytes: Long) -> Unit
    ): File {
        val initialUri = OfflineModelDownloadPolicy.validateHttpsUrl(sourceUrl, allowedHosts)
            ?: throw IllegalArgumentException("Model indirme adresi izin verilen HTTPS kaynağı değil.")

        val parent = stagingFile.absoluteFile.parentFile
            ?: throw IllegalArgumentException("Model geçici klasörü bulunamadı.")
        if (!parent.isDirectory && !parent.mkdirs()) {
            throw IllegalStateException("Model geçici klasörü oluşturulamadı.")
        }
        val metadataFile = File(parent, stagingFile.name + ".meta")
        val expectedBytes = PinnedOfflineModelArtifact.BYTE_COUNT

        if (stagingFile.exists() && stagingFile.length() > expectedBytes) {
            discardPartial(stagingFile, metadataFile)
        }
        if (stagingFile.exists() && stagingFile.length() > 0L) {
            if (!matchesResumeMetadata(metadataFile, initialUri.toASCIIString())) {
                discardPartial(stagingFile, metadataFile)
            }
        }
        if (stagingFile.isFile && stagingFile.length() == expectedBytes) {
            return promoteVerifiedArtifact(stagingFile)
        }

        val partialBytes = stagingFile.takeIf { it.isFile }?.length() ?: 0L
        val availableBytes = storageAvailableBytes(parent)
        if (!OfflineModelDownloadPolicy.hasSufficientStorage(
                availableBytes,
                partialBytes,
                expectedBytes,
                MIN_FREE_SPACE_RESERVE_BYTES
            )
        ) {
            throw java.io.IOException("Model indirmek için yeterli boş alan yok; en azından indirme payı ve güvenlik rezervi gerekli.")
        }
        writeResumeMetadata(metadataFile, initialUri.toASCIIString())

        var currentUri = initialUri
        var redirects = 0
        var connection: HttpsURLConnection? = null
        try {
            while (true) {
                if (cancelled.get()) throw DownloadCancelledException()
                if (redirects > MAX_REDIRECTS) {
                    throw IllegalStateException("Model kaynağı çok fazla yönlendirme yaptı.")
                }

                val offset = if (stagingFile.isFile) stagingFile.length() else 0L
                connection = connectionFactory(URL(currentUri.toASCIIString())).apply {
                    instanceFollowRedirects = false
                    connectTimeout = CONNECT_TIMEOUT_MS
                    readTimeout = READ_TIMEOUT_MS
                    requestMethod = "GET"
                    setRequestProperty("Accept-Encoding", "identity")
                    setRequestProperty("User-Agent", "TEXORA-AI-ModelDownloader/1")
                    if (offset > 0L) setRequestProperty("Range", "bytes=$offset-")
                }

                val status = connection.responseCode
                if (status in REDIRECT_CODES) {
                    val location = connection.getHeaderField("Location")
                        ?: throw IllegalStateException("Model kaynağı yönlendirme adresi vermedi.")
                    val redirected = OfflineModelDownloadPolicy.resolveAllowedRedirect(
                        currentUri.toASCIIString(), location, allowedHosts
                    ) ?: throw SecurityException("Model indirme yönlendirmesi izin verilen HTTPS alanında değil.")
                    connection.disconnect()
                    connection = null
                    currentUri = redirected
                    redirects += 1
                    continue
                }

                if (!connection.contentEncoding.isNullOrBlank() &&
                    !connection.contentEncoding.equals("identity", ignoreCase = true)
                ) {
                    throw SecurityException("Model kaynağı sıkıştırılmış içerik döndürdü; indirme reddedildi.")
                }

                val contentLength = connection.getHeaderFieldLong("Content-Length", -1L)
                    .takeIf { it >= 0L }

                val append = if (offset > 0L && status == HttpURLConnection.HTTP_OK) {
                    if (!OfflineModelDownloadPolicy.acceptsFullResponse(
                            status, contentLength, expectedBytes
                        )
                    ) {
                        throw IllegalStateException("Model kaynağının tam dosya boyutu sabit değerle eşleşmiyor.")
                    }
                    false
                } else if (offset > 0L) {
                    if (!OfflineModelDownloadPolicy.acceptsResumeResponse(
                            status,
                            offset,
                            connection.getHeaderField("Content-Range"),
                            contentLength,
                            expectedBytes
                        )
                    ) {
                        throw IllegalStateException("Model kaynağının devam indirme aralığı doğrulanamadı.")
                    }
                    true
                } else {
                    if (!OfflineModelDownloadPolicy.acceptsFullResponse(
                            status, contentLength, expectedBytes
                        )
                    ) {
                        throw IllegalStateException("Model kaynağının yanıtı veya dosya boyutu doğrulanamadı.")
                    }
                    false
                }

                val initialBytes = if (append) offset else 0L
                var downloaded = initialBytes
                connection.inputStream.use { input ->
                    FileOutputStream(stagingFile, append).use { output ->
                        val buffer = ByteArray(BUFFER_SIZE)
                        onProgress(downloaded, expectedBytes)
                        while (true) {
                            if (cancelled.get()) throw DownloadCancelledException()
                            val count = input.read(buffer)
                            if (count < 0) break
                            downloaded += count.toLong()
                            if (downloaded > expectedBytes) {
                                throw IllegalStateException("İndirilen model sabit dosya boyutunu aştı.")
                            }
                            output.write(buffer, 0, count)
                            onProgress(downloaded, expectedBytes)
                        }
                        output.flush()
                        output.fd.sync()
                    }
                }
                if (downloaded != expectedBytes || stagingFile.length() != expectedBytes) {
                    throw IllegalStateException("Model indirmesi eksik; geçici dosya kaldığı yerden sürdürülebilir.")
                }
                return promoteVerifiedArtifact(stagingFile)
            }
        } catch (cancelledError: DownloadCancelledException) {
            throw cancelledError
        } finally {
            connection?.disconnect()
        }
    }


    /**
     * Serializes downloads targeting the same pinned artifact, even when callers
     * create separate downloader instances. The OS lock is released on process
     * death, so a stale lock file never blocks a later retry.
     */
    internal fun <T> withArtifactDownloadLock(directory: File, action: () -> T): T {
        require(directory.isDirectory) { "Model klasörü bulunamadı." }
        val lockFile = File(directory, PinnedOfflineModelArtifact.FILE_NAME + ".download.lock")
        java.nio.channels.FileChannel.open(
            lockFile.toPath(),
            java.nio.file.StandardOpenOption.CREATE,
            java.nio.file.StandardOpenOption.WRITE
        ).use { channel ->
            val lock = try {
                channel.tryLock()
            } catch (_: java.nio.channels.OverlappingFileLockException) {
                null
            } ?: throw IllegalStateException("Bu model için başka bir indirme işlemi zaten sürüyor.")
            try {
                return action()
            } finally {
                lock.release()
            }
        }
    }

    /**
     * Atomically promotes a fully verified temporary download to the canonical
     * model filename, then publishes the loader metadata. The staging file and
     * destination are deliberately kept in the same app-private directory.
     */
    internal fun promoteVerifiedArtifact(stagingFile: File): File {
        require(stagingFile.isFile &&
            stagingFile.length() == PinnedOfflineModelArtifact.BYTE_COUNT
        ) { "Geçici model dosyası beklenen boyutta değil; kalıcı konuma aktarılamaz." }

        val parent = stagingFile.absoluteFile.parentFile
            ?: throw IllegalArgumentException("Model klasörü bulunamadı.")
        val installedFile = File(parent, PinnedOfflineModelArtifact.FILE_NAME)
        val resumeMetadata = File(parent, stagingFile.name + ".meta")

        // Keep this verification inside the promotion boundary so no caller
        // can publish trusted metadata for a same-sized but untrusted file.
        verifyDigestOrDiscard(stagingFile, resumeMetadata)

        if (stagingFile.absoluteFile != installedFile.absoluteFile) {
            // Same-directory POSIX rename is atomic and replaces an older
            // installed copy only after the incoming file has passed SHA-256.
            atomicRename(stagingFile, installedFile)
        }
        writeVerifiedArtifactMetadata(installedFile)
        if (resumeMetadata.exists()) resumeMetadata.delete()
        return installedFile
    }

    /**
     * Called only after the complete artifact has passed its pinned size and
     * SHA-256 check. Publishes the exact metadata contract consumed by
     * OfflineAiEngine's trust gate using a same-directory atomic rename.
     */
    private fun writeVerifiedArtifactMetadata(modelFile: File): File {
        require(modelFile.isFile &&
            modelFile.name == PinnedOfflineModelArtifact.FILE_NAME &&
            modelFile.length() == PinnedOfflineModelArtifact.BYTE_COUNT
        ) { "Doğrulanmış model dosyası beklenen ad ve boyutta değil." }

        val metadataFile = File(modelFile.parentFile, "model-integrity.json")
        val temporary = File(modelFile.parentFile, metadataFile.name + ".tmp")
        try {
            FileOutputStream(temporary).use { output ->
                output.write(PinnedOfflineModelArtifact.createMetadata().toString().toByteArray(Charsets.UTF_8))
                output.fd.sync()
            }
            // POSIX rename on the same app-private filesystem atomically
            // replaces an existing destination; no delete-then-rename gap.
            atomicRename(temporary, metadataFile)
            return metadataFile
        } finally {
            temporary.delete()
        }
    }

    internal fun readResumeMetadataBounded(file: File): String? {
        if (!file.isFile) return null
        return try {
            val output = java.io.ByteArrayOutputStream()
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
            output.toByteArray().toString(Charsets.UTF_8).takeIf { it.isNotBlank() }
        } catch (_: Exception) {
            null
        }
    }

    private fun matchesResumeMetadata(file: File, sourceUrl: String): Boolean {
        if (!file.isFile || file.length() !in 1..MAX_METADATA_BYTES) return false
        return try {
            val metadataText = readResumeMetadataBounded(file) ?: return false
            val metadata = JSONObject(metadataText)
            metadata.optInt("schemaVersion", -1) == 1 &&
                metadata.optString("sourceUrl") == sourceUrl &&
                metadata.optString("artifactVersion") == PinnedOfflineModelArtifact.VERSION &&
                metadata.optLong("expectedBytes", -1L) == PinnedOfflineModelArtifact.BYTE_COUNT &&
                metadata.optString("expectedSha256") == PinnedOfflineModelArtifact.SHA256
        } catch (_: Exception) {
            false
        }
    }

    private fun writeResumeMetadata(file: File, sourceUrl: String) {
        val temporary = File(file.parentFile, file.name + ".tmp")
        try {
            val json = JSONObject()
                .put("schemaVersion", 1)
                .put("sourceUrl", sourceUrl)
                .put("artifactVersion", PinnedOfflineModelArtifact.VERSION)
                .put("expectedBytes", PinnedOfflineModelArtifact.BYTE_COUNT)
                .put("expectedSha256", PinnedOfflineModelArtifact.SHA256)
            FileOutputStream(temporary).use { output ->
                output.write(json.toString().toByteArray(Charsets.UTF_8))
                output.fd.sync()
            }
            // Replace the old sidecar atomically. A crash must not leave a
            // valid partial download without its matching resume metadata.
            atomicRename(temporary, file)
        } finally {
            temporary.delete()
        }
    }

    private fun verifyDigestOrDiscard(file: File, metadata: File) {
        val digest = MessageDigest.getInstance("SHA-256")
        var total = 0L
        try {
            file.inputStream().buffered().use { input ->
                val buffer = ByteArray(BUFFER_SIZE)
                while (true) {
                    val count = input.read(buffer)
                    if (count < 0) break
                    total += count.toLong()
                    if (total > PinnedOfflineModelArtifact.BYTE_COUNT) {
                        throw IllegalStateException("Model dosyası beklenen boyutu aştı.")
                    }
                    digest.update(buffer, 0, count)
                }
            }
            val actual = digest.digest().joinToString("") { "%02x".format(it) }
            if (!PinnedOfflineModelArtifact.matchesDigest(actual, total)) {
                throw SecurityException("Model SHA-256 veya dosya boyutu doğrulanamadı; indirme reddedildi.")
            }
        } catch (error: Exception) {
            discardPartial(file, metadata)
            throw error
        }
    }

    private fun discardPartial(file: File, metadata: File) {
        if (file.exists() && !file.delete()) {
            throw IllegalStateException("Doğrulanamayan geçici model dosyası temizlenemedi.")
        }
        if (metadata.exists() && !metadata.delete()) {
            throw IllegalStateException("Doğrulanamayan indirme devam kaydı temizlenemedi.")
        }
    }

    internal class DownloadCancelledException :
        Exception("Model indirme kullanıcı tarafından iptal edildi; doğrulanmamış dosya geçici olarak saklandı.")

    private companion object {
        const val CONNECT_TIMEOUT_MS = 20_000
        const val READ_TIMEOUT_MS = 45_000
        const val MAX_REDIRECTS = 5
        const val MAX_METADATA_BYTES = 16 * 1024L
        const val MIN_FREE_SPACE_RESERVE_BYTES = 128L * 1024L * 1024L
        const val BUFFER_SIZE = 256 * 1024
        val REDIRECT_CODES = setOf(301, 302, 303, 307, 308)
    }
}
