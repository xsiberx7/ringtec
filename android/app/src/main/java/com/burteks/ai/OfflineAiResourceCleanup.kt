package com.burteks.ai

/**
 * Tracks independent native resource close operations so a failed close can be retried.
 *
 * Conversation and engine are deliberately closed separately: a successful close is
 * never repeated just because the other resource failed to close.
 */
internal class OfflineAiResourceCleanup {
    var conversationClosed: Boolean = false
        private set
    var engineClosed: Boolean = false
        private set

    fun close(
        conversationPresent: Boolean,
        enginePresent: Boolean,
        closeConversation: () -> Unit,
        closeEngine: () -> Unit
    ): Exception? {
        var failure: Exception? = null

        if (!conversationPresent) {
            conversationClosed = true
        } else if (!conversationClosed) {
            try {
                closeConversation()
                conversationClosed = true
            } catch (error: Exception) {
                failure = error
            }
        }

        if (!enginePresent) {
            engineClosed = true
        } else if (!engineClosed) {
            try {
                closeEngine()
                engineClosed = true
            } catch (error: Exception) {
                if (failure == null) failure = error else failure.addSuppressed(error)
            }
        }

        return failure
    }

    /**
     * Releases an owning reference only after native resource closure succeeds.
     * On failure the caller keeps the reference and can retry cleanup later.
     */
    fun closeBeforeRelease(
        closeResource: () -> Unit,
        releaseReference: () -> Unit
    ): Exception? {
        return try {
            closeResource()
            releaseReference()
            null
        } catch (error: Exception) {
            error
        }
    }

    fun isComplete(conversationPresent: Boolean, enginePresent: Boolean): Boolean =
        (!conversationPresent || conversationClosed) && (!enginePresent || engineClosed)

    fun isHealthyLoaded(): Boolean = !conversationClosed && !engineClosed

    fun reset() {
        conversationClosed = false
        engineClosed = false
    }
}
