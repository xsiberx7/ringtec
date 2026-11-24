package com.burteks.ai

import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.File
import java.security.MessageDigest

/**
 * Release-pinned LiteRT Community Qwen3 artifact.
 * This is an app-release hash pin, not a claim that the upstream publisher
 * cryptographically signed the artifact.
 */
internal object PinnedOfflineModelArtifact {
    const val FILE_NAME = "Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm"
    const val BYTE_COUNT = 977_184_032L
    const val SHA256 = "2eeffef7b51bc3e1225ea69fe7aa5f417397934b56a5b6c20cc068d6fd2c918b"
    const val VERSION = "d9b8a9126e5ac18591306eacd4311ba43b92421e"
    private const val MAX_METADATA_BYTES = 64 * 1024L
    const val SOURCE_URL = "https://huggingface.co/litert-community/Qwen3-1.7B/resolve/d9b8a9126e5ac18591306eacd4311ba43b92421e/Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm"

    fun matchesDigest(sha256: String, bytes: Long): Boolean =
        sha256 == SHA256 && bytes == BYTE_COUNT

    fun createMetadata(): JSONObject = JSONObject()
        .put("schemaVersion", 1)
        .put("verificationMode", "PINNED_ARTIFACT_SHA256")
        .put("filename", FILE_NAME)
        .put("sha256", SHA256)
        .put("bytes", BYTE_COUNT)
        .put("version", VERSION)
        .put("sourceUrl", SOURCE_URL)
        .put("publisher", "litert-community")
        .put("license", "Apache-2.0")

    internal fun readMetadataBounded(file: File): String? {
        return try {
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
            output.toByteArray().toString(Charsets.UTF_8)
        } catch (_: Exception) {
            null
        }
    }

    fun verify(modelFile: File, metadataFile: File, expectedFilename: String): Boolean {
        if (!modelFile.isFile || !metadataFile.isFile ||
            expectedFilename != FILE_NAME || modelFile.name != FILE_NAME ||
            modelFile.length() != BYTE_COUNT || metadataFile.length() !in 1..(64 * 1024L)
        ) return false

        return try {
            val metadataText = readMetadataBounded(metadataFile) ?: return false
            val metadata = JSONObject(metadataText)
            if (metadata.optInt("schemaVersion", -1) != 1 ||
                metadata.optString("verificationMode") != "PINNED_ARTIFACT_SHA256" ||
                metadata.optString("filename") != FILE_NAME ||
                metadata.optString("sha256") != SHA256 ||
                metadata.optLong("bytes", -1L) != BYTE_COUNT ||
                metadata.optString("version") != VERSION ||
                metadata.optString("sourceUrl") != SOURCE_URL ||
                metadata.optString("publisher") != "litert-community" ||
                metadata.optString("license") != "Apache-2.0"
            ) return false

            val digest = MessageDigest.getInstance("SHA-256")
            var total = 0L
            modelFile.inputStream().buffered().use { input ->
                val buffer = ByteArray(1024 * 1024)
                while (true) {
                    val count = input.read(buffer)
                    if (count < 0) break
                    total += count.toLong()
                    if (total > BYTE_COUNT) return false
                    digest.update(buffer, 0, count)
                }
            }
            val actual = digest.digest().joinToString("") { "%02x".format(it) }
            total == BYTE_COUNT && actual == SHA256 && modelFile.length() == BYTE_COUNT
        } catch (_: Exception) {
            false
        }
    }
}
