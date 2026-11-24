package com.burteks.ai

import java.io.Closeable
import java.util.concurrent.CancellationException
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicReference

/** Cancellation token that also closes a currently blocked provider stream. */
internal class CancellableModelImportSession {
    private val cancelled = AtomicBoolean(false)
    private val activeStream = AtomicReference<Closeable?>(null)

    fun attach(stream: Closeable) {
        if (cancelled.get()) {
            stream.close()
            throw CancellationException("Model içe aktarma iptal edildi.")
        }
        activeStream.set(stream)
        if (cancelled.get() && activeStream.compareAndSet(stream, null)) {
            stream.close()
            throw CancellationException("Model içe aktarma iptal edildi.")
        }
    }

    fun detach(stream: Closeable) {
        activeStream.compareAndSet(stream, null)
    }

    fun throwIfCancelled() {
        if (cancelled.get() || Thread.currentThread().isInterrupted) {
            throw CancellationException("Model içe aktarma iptal edildi.")
        }
    }

    fun isCancelled(): Boolean = cancelled.get()

    fun cancel() {
        if (!cancelled.compareAndSet(false, true)) return
        try {
            activeStream.getAndSet(null)?.close()
        } catch (_: Exception) {
            // The worker will observe the cancellation flag and clean its staging file.
        }
    }
}
