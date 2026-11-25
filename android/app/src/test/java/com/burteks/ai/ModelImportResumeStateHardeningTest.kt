package com.burteks.ai
import org.junit.Assert.*
import org.junit.Test
import java.io.File
class ModelImportResumeStateHardeningTest {
 @Test fun malformedSidecarIsRejected() { val d=createTempDir(); try { val p=File(d,"p").apply{writeBytes(byteArrayOf(1))}; val s=File(d,"s").apply{writeText("broken")}; assertNull(ModelImportResumeState.read(s,p,"uri",10)) } finally { d.deleteRecursively() } }
 @Test fun clearDeletesStateAndPartial() { val d=createTempDir(); try { val p=File(d,"p").apply{writeBytes(byteArrayOf(1))}; val s=File(d,"s").apply{writeText("{}")}; assertTrue(ModelImportResumeState.clear(s,p)); assertFalse(s.exists()); assertFalse(p.exists()) } finally {d.deleteRecursively()} }
 @Test fun invalidUriInputCannotPersist() { val d=createTempDir(); try { val p=File(d,"p").apply{writeBytes(byteArrayOf(1))}; assertFalse(ModelImportResumeState.write(File(d,"s"),p,"",10)) } finally {d.deleteRecursively()} }
}