package com.burteks.ai

import org.junit.Assert.*
import org.junit.Test
import java.io.File

class ModelImportResumeFilesTest {
    @Test fun usesStablePathsAndPersistsBoundedPoint() {
        val dir = createTempDir()
        try {
            val files = ModelImportResumeFiles(dir)
            files.partial.writeBytes(byteArrayOf(1, 2, 3))
            assertTrue(files.persist("content://provider/model", 10))
            val point = files.resumePoint("content://provider/model", 10)
            assertEquals(3L, point?.byteOffset)
            assertEquals("content://provider/model", point?.sourceUri)
        } finally { dir.deleteRecursively() }
    }

    @Test fun mismatchedUriDoesNotResumeAndCanReset() {
        val dir = createTempDir()
        try {
            val files = ModelImportResumeFiles(dir)
            files.partial.writeBytes(byteArrayOf(1, 2))
            assertTrue(files.persist("content://provider/one", 10))
            assertNull(files.resumePoint("content://provider/two", 10))
            assertTrue(files.reset())
            assertFalse(files.partial.exists())
            assertFalse(files.sidecar.exists())
        } finally { dir.deleteRecursively() }
    }

    @Test fun invalidPartialLengthFailsClosed() {
        val dir = createTempDir()
        try {
            val files = ModelImportResumeFiles(dir)
            files.partial.writeBytes(byteArrayOf(1, 2, 3))
            assertTrue(files.persist("content://provider/model", 10))
            files.partial.writeBytes(byteArrayOf(1))
            assertNull(files.resumePoint("content://provider/model", 10))
        } finally { dir.deleteRecursively() }
    }
}
