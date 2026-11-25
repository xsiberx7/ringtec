package com.burteks.ai

import org.junit.Assert.*
import org.junit.Test
import java.io.File

class ModelImportResumeStateTest {
 @Test fun matchingUriAndLengthYieldResumeOffset() {
  val dir=createTempDir()
  try { val partial=File(dir,"partial").apply{writeBytes(byteArrayOf(1,2,3))}; val state=File(dir,"state.json")
   assertTrue(ModelImportResumeState.write(state,partial,"content://provider/item",10))
   assertEquals(3L,ModelImportResumeState.read(state,partial,"content://provider/item",10)?.byteOffset)
  } finally {dir.deleteRecursively()}
 }
 @Test fun uriMismatchDoesNotResume() {
  val dir=createTempDir()
  try { val partial=File(dir,"partial").apply{writeBytes(byteArrayOf(1,2))}; val state=File(dir,"state.json")
   ModelImportResumeState.write(state,partial,"content://a",10); assertNull(ModelImportResumeState.read(state,partial,"content://b",10))
  } finally {dir.deleteRecursively()}
 }
 @Test fun changedPartialLengthDoesNotResume() {
  val dir=createTempDir()
  try { val partial=File(dir,"partial").apply{writeBytes(byteArrayOf(1,2))}; val state=File(dir,"state.json")
   ModelImportResumeState.write(state,partial,"content://a",10); partial.appendBytes(byteArrayOf(3))
   assertNull(ModelImportResumeState.read(state,partial,"content://a",10))
  } finally {dir.deleteRecursively()}
 }
 @Test fun overLimitPartialDoesNotResume() {
  val dir=createTempDir()
  try { val partial=File(dir,"partial").apply{writeBytes(byteArrayOf(1,2,3))}; val state=File(dir,"state.json")
   ModelImportResumeState.write(state,partial,"content://a",10); assertNull(ModelImportResumeState.read(state,partial,"content://a",2))
  } finally {dir.deleteRecursively()}
 }
}