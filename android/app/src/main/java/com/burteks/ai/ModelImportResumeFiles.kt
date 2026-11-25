package com.burteks.ai

import java.io.File

/** Stable paths and fail-closed validation for resumable model imports. */
internal class ModelImportResumeFiles(directory: File) {
    val partial = File(directory, ".model-import-resume.part")
    val sidecar = File(directory, ".model-import-resume.json")

    fun resumePoint(sourceUri: String, maxBytes: Long): ModelImportResumeState.ResumePoint? =
        ModelImportResumeState.read(sidecar, partial, sourceUri, maxBytes)

    fun persist(sourceUri: String, maxBytes: Long): Boolean =
        ModelImportResumeState.write(sidecar, partial, sourceUri, maxBytes)

    /** Invalid or mismatched state is discarded together to prevent cross-source append. */
    fun reset(): Boolean = ModelImportResumeState.clear(sidecar, partial)

    fun clearAfterInstall(): Boolean = reset()
}
