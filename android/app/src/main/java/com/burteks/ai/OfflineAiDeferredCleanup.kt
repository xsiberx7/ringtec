package com.burteks.ai

/**
 * Holds a native resource whose close operation failed, allowing a later
 * Activity instance to retry instead of losing the final owning reference.
 */
internal class DeferredResourceCleanupRegistry<T : Any> {
    private val lock = Any()
    private var pendingResource: T? = null

    fun retain(resource: T) {
        synchronized(lock) {
            pendingResource = resource
        }
    }

    fun retry(closeResource: (T) -> Unit): Exception? = synchronized(lock) {
        val resource = pendingResource ?: return@synchronized null
        try {
            closeResource(resource)
            if (pendingResource === resource) pendingResource = null
            null
        } catch (error: Exception) {
            error
        }
    }

    fun hasPendingResource(): Boolean = synchronized(lock) {
        pendingResource != null
    }
}

/** Process-scoped owner for engines that could not be closed during Activity teardown. */
internal object OfflineAiDeferredCleanup {
    private val registry = DeferredResourceCleanupRegistry<OfflineAiEngine>()

    fun retain(engine: OfflineAiEngine) = registry.retain(engine)

    fun retry(): Exception? = registry.retry { engine -> engine.unload() }
}
