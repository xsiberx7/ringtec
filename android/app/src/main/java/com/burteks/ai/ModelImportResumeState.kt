package com.burteks.ai

import org.json.JSONObject
import java.io.File

/** Bounded, URI-bound metadata for a resumable local model copy. */
internal object ModelImportResumeState {
    private const val MAX_STATE_BYTES = 16 * 1024L
    private const val STATE_VERSION = 1
    data class ResumePoint(val sourceUri: String, val byteOffset: Long)

    fun read(stateFile: File, partialFile: File, sourceUri: String, maxBytes: Long): ResumePoint? {
        if (!stateFile.isFile || !partialFile.isFile || maxBytes <= 0 || stateFile.length() !in 1..MAX_STATE_BYTES) return null
        return try {
            val json = JSONObject(stateFile.readText(Charsets.UTF_8))
            if (json.optInt("version", -1) != STATE_VERSION || json.optString("sourceUri") != sourceUri) return null
            val offset = json.optLong("byteOffset", -1L)
            if (offset <= 0 || offset > maxBytes || partialFile.length() != offset) return null
            ResumePoint(sourceUri, offset)
        } catch (_: Exception) { null }
    }

    fun write(stateFile: File, partialFile: File, sourceUri: String, maxBytes: Long): Boolean {
        val offset = partialFile.length()
        if (!partialFile.isFile || offset <= 0 || offset > maxBytes || sourceUri.isBlank() || sourceUri.length > 4096) return false
        val parent = stateFile.parentFile ?: return false
        if (!parent.exists() && !parent.mkdirs()) return false
        val temp = File(parent, stateFile.name + ".tmp")
        return try {
            temp.writeText(JSONObject().put("version", STATE_VERSION).put("sourceUri", sourceUri).put("byteOffset", offset).toString(), Charsets.UTF_8)
            if (temp.length() > MAX_STATE_BYTES) { temp.delete(); return false }
            if (stateFile.exists() && !stateFile.delete()) { temp.delete(); return false }
            if (!temp.renameTo(stateFile)) { temp.delete(); false } else true
        } catch (_: Exception) { temp.delete(); false }
    }

    fun clear(stateFile: File, partialFile: File): Boolean =
        (!stateFile.exists() || stateFile.delete()) && (!partialFile.exists() || partialFile.delete())
}