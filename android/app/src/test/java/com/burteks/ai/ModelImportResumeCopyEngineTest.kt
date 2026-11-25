package com.burteks.ai
import org.junit.Assert.*
import org.junit.Test
import java.io.ByteArrayInputStream
import java.io.File
class ModelImportResumeCopyEngineTest {
 @Test fun appendResumesAtOffsetAndHashesWholeFile() { val d=createTempDir();try {val p=File(d,"p").apply{writeBytes(byteArrayOf(1,2))};val r=ModelImportResumeCopyEngine.appendFrom(ByteArrayInputStream(byteArrayOf(1,2,3,4)),p,2,10,CancellableModelImportSession());assertEquals(4L,r.totalBytes);assertEquals("9f64a747e1b97f131fabb6b447296c9b6f0201e79fb3c5356e6c77e89b6a806a",r.sha256);assertArrayEquals(byteArrayOf(1,2,3,4),p.readBytes()) }finally{d.deleteRecursively()} }
 @Test fun rejectsMismatchOffset() {val d=createTempDir();try{val p=File(d,"p").apply{writeBytes(byteArrayOf(1))};try{ModelImportResumeCopyEngine.appendFrom(ByteArrayInputStream(byteArrayOf(1,2)),p,2,10,CancellableModelImportSession());fail()}catch(_:IllegalArgumentException){} }finally{d.deleteRecursively()} }
}