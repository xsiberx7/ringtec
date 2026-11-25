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
        if (sourceUri.isBlank() || sourceUri.length > 4096) return null
        return try {
            val json = JSONObject(stateFile.readText(Charsets.UTF_8))
            if (json.optInt("version", -1) != STATE_VERSION || json.optString("sourceUri") != sourceUri) return null
            val offset = json.optLong("byteOffset", -1L)
            if (offset <= 0 || offset > maxBytes || partialFile.length() != offset) return null
            ResumePoint(sourceUri, offset)
        } catch (_: Exception) { null }
    }

    /** Replacement keeps the old state intact until the new sidecar is fully written. */
    fun write(stateFile: File, partialFile: File, sourceUri: String, maxBytes: Long): Boolean {
        val offset = partialFile.length()
        if (!partialFile.isFile || offset <= 0 || offset > maxBytes || sourceUri.isBlank() || sourceUri.length > 4096) return false
        val parent = stateFile.parentFile ?: return false
        if (!parent.exists() && !parent.mkdirs()) return false
        val temp = File(parent, stateFile.name + ".tmp")
        val backup = File(parent, stateFile.name + ".bak")
        return try {
            temp.writeText(JSONObject().put("version", STATE_VERSION).put("sourceUri", sourceUri).put("byteOffset", offset).toString(), Charsets.UTF_8)
            if (temp.length() > MAX_STATE_BYTES) { temp.delete(); return false }
            if (backup.exists() && !backup.delete()) { temp.delete(); return false }
            if (stateFile.exists() && !stateFile.renameTo(backup)) { temp.delete(); return false }
            if (temp.renameTo(stateFile)) {
                backup.delete()
                true
            } else {
                if (backup.exists()) backup.renameTo(stateFile)
                temp.delete()
                false
            }
        } catch (_: Exception) {
            temp.delete()
            if (!stateFile.exists() && backup.exists()) backup.renameTo(stateFile)
            false
        }
    }

    fun clear(stateFile: File, partialFile: File): Boolean {
        if (stateFile.exists() && !stateFile.delete()) return false
        return !partialFile.exists() || partialFile.delete()
    }
}