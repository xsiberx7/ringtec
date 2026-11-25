package com.burteks.ai
import org.junit.Assert.*
import org.junit.Test
import java.io.ByteArrayInputStream
import java.io.File
class ModelImportResumeCopyTest {
 @Test fun discardExactlyConsumesOffsetOnly() { val input=ByteArrayInputStream(byteArrayOf(1,2,3,4,5)); assertTrue(ModelImportResumeCopy.discardExactly(input,3)); assertEquals(4,input.read()) }
 @Test fun discardReturnsFalseWhenSourceTooShort() { assertFalse(ModelImportResumeCopy.discardExactly(ByteArrayInputStream(byteArrayOf(1)),2)) }
 @Test fun zeroOffsetDoesNotConsumeInput() { val input=ByteArrayInputStream(byteArrayOf(9)); assertTrue(ModelImportResumeCopy.discardExactly(input,0)); assertEquals(9,input.read()) }
 @Test fun partialDigestAndLengthAreRecomputed() { val dir=createTempDir(); try { val f=File(dir,"partial").apply{writeBytes(byteArrayOf(10,20,30))}; val result=ModelImportResumeCopy.digestPrefix(f,10); assertEquals(3L,result.second); assertEquals("6951bbd9c2178b2a9d01714687307afda1eb6161ff8c398486a76683e7b42925",result.first) } finally {dir.deleteRecursively()} }
}