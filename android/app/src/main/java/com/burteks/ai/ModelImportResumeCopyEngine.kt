package com.burteks.ai

import java.io.File
import java.io.InputStream
import java.io.FileOutputStream
import java.security.MessageDigest

/** Streaming append engine. Existing bytes are rehashed and source offset is consumed exactly. */
internal object ModelImportResumeCopyEngine {
    data class Result(val sha256: String, val totalBytes: Long)

    fun appendFrom(source: InputStream, partial: File, offset: Long, maxBytes: Long,
                   session: CancellableModelImportSession): Result {
        require(offset >= 0 && offset <= maxBytes)
        require(partial.isFile && partial.length() == offset) { "Devam dosyası boyutu uyuşmuyor." }
        val digest = MessageDigest.getInstance("SHA-256")
        val (prefixHash, prefixLength) = ModelImportResumeCopy.digestPrefix(partial, maxBytes)
        require(prefixLength == offset) { "Ön bölüm doğrulanamadı." }
        // Digest the prefix into this operation's hash state.
        partial.inputStream().buffered().use { prefix ->
            val buffer = ByteArray(64 * 1024)
            var readTotal = 0L
            while (true) {
                session.throwIfCancelled()
                val n = prefix.read(buffer)
                if (n < 0) break
                readTotal += n
                if (readTotal > offset) throw IllegalStateException("Ön bölüm uzunluğu değişti.")
                digest.update(buffer, 0, n)
            }
        }
        if (!ModelImportResumeCopy.discardExactly(source, offset)) throw IllegalStateException("Kaynak devam konumuna ulaşamadı.")
        FileOutputStream(partial, true).buffered().use { output ->
            val buffer = ByteArray(1024 * 1024)
            var total = offset
            while (true) {
                session.throwIfCancelled()
                val n = source.read(buffer)
                if (n < 0) break
                total += n
                if (total > maxBytes) throw IllegalStateException("Model boyut sınırını aşıyor.")
                digest.update(buffer, 0, n)
                output.write(buffer, 0, n)
            }
            output.flush()
            return Result(digest.digest().joinToString("") { "%02x".format(it) }, total)
        }
    }
}