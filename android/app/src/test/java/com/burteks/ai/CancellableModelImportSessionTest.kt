package com.burteks.ai

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.ByteArrayInputStream
import java.io.IOException
import java.util.concurrent.CancellationException

class CancellableModelImportSessionTest {
    @Test
    fun cancellationClosesTheActiveInputStream() {
        val session = CancellableModelImportSession()
        var closed = false
        val stream = object : ByteArrayInputStream(byteArrayOf(1, 2, 3)) {
            override fun close() {
                closed = true
                super.close()
            }
        }

        session.attach(stream)
        session.cancel()

        assertTrue(session.isCancelled())
        assertTrue(closed)
        try {
            session.throwIfCancelled()
            throw AssertionError("Expected cancellation")
        } catch (_: CancellationException) {
            // expected
        }
    }

    @Test
    fun attachAfterCancellationClosesStreamAndRejectsWork() {
        val session = CancellableModelImportSession()
        session.cancel()
        var closed = false
        val stream = object : ByteArrayInputStream(byteArrayOf(4)) {
            override fun close() {
                closed = true
                super.close()
            }
        }

        try {
            session.attach(stream)
            throw AssertionError("Expected cancellation")
        } catch (_: CancellationException) {
            // expected
        }
        assertTrue(closed)
    }

    @Test
    fun detachPreventsLaterCancellationFromClosingCompletedStream() {
        val session = CancellableModelImportSession()
        var closed = false
        val stream = object : ByteArrayInputStream(byteArrayOf(5)) {
            override fun close() {
                closed = true
                super.close()
            }
        }
        session.attach(stream)
        session.detach(stream)
        session.cancel()
        assertFalse(closed)
    }
}
