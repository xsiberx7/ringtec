package com.burteks.ai

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class OfflineAiResourceCleanupTest {
    @Test
    fun closesConversationBeforeEngineAndCompletes() {
        val cleanup = OfflineAiResourceCleanup()
        val calls = mutableListOf<String>()

        val failure = cleanup.close(
            conversationPresent = true,
            enginePresent = true,
            closeConversation = { calls += "conversation" },
            closeEngine = { calls += "engine" }
        )

        assertNull(failure)
        assertEquals(listOf("conversation", "engine"), calls)
        assertTrue(cleanup.isComplete(true, true))
    }

    @Test
    fun retriesOnlyConversationWhenItsCloseFails() {
        val cleanup = OfflineAiResourceCleanup()
        var conversationAttempts = 0
        var engineAttempts = 0

        val firstFailure = cleanup.close(
            true, true,
            closeConversation = {
                conversationAttempts++
                error("conversation close failed")
            },
            closeEngine = { engineAttempts++ }
        )

        assertNotNull(firstFailure)
        assertFalse(cleanup.isComplete(true, true))

        val retryFailure = cleanup.close(
            true, true,
            closeConversation = { conversationAttempts++ },
            closeEngine = { engineAttempts++ }
        )

        assertNull(retryFailure)
        assertEquals(2, conversationAttempts)
        assertEquals(1, engineAttempts)
        assertTrue(cleanup.isComplete(true, true))
    }

    @Test
    fun retriesOnlyEngineWhenItsCloseFails() {
        val cleanup = OfflineAiResourceCleanup()
        var conversationAttempts = 0
        var engineAttempts = 0

        val firstFailure = cleanup.close(
            true, true,
            closeConversation = { conversationAttempts++ },
            closeEngine = {
                engineAttempts++
                error("engine close failed")
            }
        )

        assertNotNull(firstFailure)
        val retryFailure = cleanup.close(
            true, true,
            closeConversation = { conversationAttempts++ },
            closeEngine = { engineAttempts++ }
        )

        assertNull(retryFailure)
        assertEquals(1, conversationAttempts)
        assertEquals(2, engineAttempts)
        assertTrue(cleanup.isComplete(true, true))
    }

    @Test
    fun retriesBothResourcesWhenBothClosesFail() {
        val cleanup = OfflineAiResourceCleanup()
        var conversationAttempts = 0
        var engineAttempts = 0

        val failure = cleanup.close(
            true, true,
            closeConversation = {
                conversationAttempts++
                error("conversation close failed")
            },
            closeEngine = {
                engineAttempts++
                error("engine close failed")
            }
        )

        assertNotNull(failure)
        assertEquals(1, failure!!.suppressed.size)

        val retryFailure = cleanup.close(
            true, true,
            closeConversation = { conversationAttempts++ },
            closeEngine = { engineAttempts++ }
        )

        assertNull(retryFailure)
        assertEquals(2, conversationAttempts)
        assertEquals(2, engineAttempts)
        assertTrue(cleanup.isComplete(true, true))
    }

    @Test
    fun retriesEngineWhenInitializationFailedBeforeConversationCreation() {
        val cleanup = OfflineAiResourceCleanup()
        var conversationAttempts = 0
        var engineAttempts = 0

        val firstFailure = cleanup.close(
            conversationPresent = false,
            enginePresent = true,
            closeConversation = { conversationAttempts++ },
            closeEngine = {
                engineAttempts++
                error("engine close failed")
            }
        )

        assertNotNull(firstFailure)
        assertTrue(cleanup.conversationClosed)
        assertFalse(cleanup.engineClosed)

        val retryFailure = cleanup.close(
            conversationPresent = false,
            enginePresent = true,
            closeConversation = { conversationAttempts++ },
            closeEngine = { engineAttempts++ }
        )

        assertNull(retryFailure)
        assertEquals(0, conversationAttempts)
        assertEquals(2, engineAttempts)
        assertTrue(cleanup.isComplete(false, true))
    }

    @Test
    fun doesNotCloseResourcesThatWereNeverCreated() {
        val cleanup = OfflineAiResourceCleanup()
        var closeCalls = 0

        val failure = cleanup.close(
            conversationPresent = false,
            enginePresent = false,
            closeConversation = { closeCalls++ },
            closeEngine = { closeCalls++ }
        )

        assertNull(failure)
        assertEquals(0, closeCalls)
        assertTrue(cleanup.isComplete(false, false))
    }

    @Test
    fun successfulCloseIsIdempotentAcrossRepeatedCleanupCalls() {
        val cleanup = OfflineAiResourceCleanup()
        val calls = mutableListOf<String>()
        val closeConversation = { calls += "conversation" }
        val closeEngine = { calls += "engine" }

        assertNull(cleanup.close(true, true, closeConversation, closeEngine))
        assertNull(cleanup.close(true, true, closeConversation, closeEngine))

        assertEquals(listOf("conversation", "engine"), calls)
        assertTrue(cleanup.isComplete(true, true))
    }

    @Test
    fun resetStartsANewResourceLifecycle() {
        val cleanup = OfflineAiResourceCleanup()
        cleanup.close(true, true, {}, {})
        assertTrue(cleanup.isComplete(true, true))

        cleanup.reset()

        assertFalse(cleanup.conversationClosed)
        assertFalse(cleanup.engineClosed)
        assertTrue(cleanup.isHealthyLoaded())
    }
    @Test
    fun keepsOwningReferenceWhenResourceCloseFails() {
        val cleanup = OfflineAiResourceCleanup()
        var released = false
        var attempts = 0

        val firstFailure = cleanup.closeBeforeRelease(
            closeResource = {
                attempts++
                error("native close failed")
            },
            releaseReference = { released = true }
        )

        assertNotNull(firstFailure)
        assertFalse(released)

        val retryFailure = cleanup.closeBeforeRelease(
            closeResource = { attempts++ },
            releaseReference = { released = true }
        )

        assertNull(retryFailure)
        assertTrue(released)
        assertEquals(2, attempts)
    }

}
