package com.burteks.ai

import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test

class DeferredResourceCleanupRegistryTest {
    @Test
    fun retainsResourceAfterFailureAndRetriesLater() {
        val registry = DeferredResourceCleanupRegistry<Any>()
        val resource = Any()
        var attempts = 0

        registry.retain(resource)
        val firstFailure = registry.retry {
            attempts++
            error("native close failed")
        }

        assertNotNull(firstFailure)
        assertTrue(registry.hasPendingResource())

        val retryFailure = registry.retry {
            attempts++
            assertSame(resource, it)
        }

        assertNull(retryFailure)
        assertFalse(registry.hasPendingResource())
        assertTrue(attempts == 2)
    }

    @Test
    fun successfulCloseClearsOnlyTheResourceThatWasClosed() {
        val registry = DeferredResourceCleanupRegistry<Any>()
        val oldResource = Any()
        val replacement = Any()
        registry.retain(oldResource)

        val failure = registry.retry {
            registry.retain(replacement)
        }

        assertNull(failure)
        assertTrue(registry.hasPendingResource())
        var closed: Any? = null
        assertNull(registry.retry { closed = it })
        assertSame(replacement, closed)
        assertFalse(registry.hasPendingResource())
    }
}
