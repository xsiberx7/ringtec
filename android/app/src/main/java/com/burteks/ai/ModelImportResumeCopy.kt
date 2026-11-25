package com.burteks.ai

import java.io.File
import java.io.InputStream
import java.security.MessageDigest

/** Safe primitives for later wiring into the resumable importer. */
internal object ModelImportResumeCopy {
    fun digestPrefix(file: File, maxBytes: Long): Pair<String, Long> {
        require(file.isFile && file.length() <= maxBytes && maxBytes > 0) { "Partial file exceeds bounds." }
        val digest = MessageDigest.getInstance("SHA-256")
        var total = 0L
        file.inputStream().buffered().use { input ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val count = input.read(buffer)
                if (count < 0) break
                total += count.toLong()
                require(total <= maxBytes) { "Partial file exceeds bounds." }
                digest.update(buffer, 0, count)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) } to total
    }

    /** Reads and discards exactly offset bytes, returning false if the source ends early. */
    fun discardExactly(input: InputStream, offset: Long, checkCancelled: () -> Unit = {}): Boolean {
        require(offset >= 0)
        val buffer = ByteArray(64 * 1024)
        var remaining = offset
        while (remaining > 0) {
            checkCancelled()
            val count = input.read(buffer, 0, minOf(buffer.size.toLong(), remaining).toInt())
            if (count < 0) return false
            if (count == 0) continue
            remaining -= count.toLong()
        }
        checkCancelled()
        return true
    }
}