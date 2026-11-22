package com.burteks.ai

import android.content.Context
import com.google.ai.edge.litertlm.Backend
import com.google.ai.edge.litertlm.ConversationConfig
import com.google.ai.edge.litertlm.Engine
import com.google.ai.edge.litertlm.EngineConfig
import java.io.File

/**
 * CPU-first LiteRT-LM lifecycle wrapper.
 *
 * This class is deliberately not connected to the WebView bridge yet. The
 * publisher-signature trust chain must be configured and verified before any
 * model can be passed to load(). Call all methods from a background executor.
 */
internal class OfflineAiEngine(
    context: Context,
    private val trustGate: OfflineAiModelTrustGate
) {
    private companion object {
        const val MAX_OUTPUT_TOKENS = 512
    }
    private val appContext = context.applicationContext
    private val lock = Any()
    private var engine: Engine? = null
    private var conversation: com.google.ai.edge.litertlm.Conversation? = null

    fun load(modelFile: File) = synchronized(lock) {
        if (engine != null && conversation != null) return@synchronized
        require(modelFile.isFile && modelFile.length() > 0L) {
            "LiteRT-LM model dosyası bulunamadı."
        }
        val metadataFile = File(modelFile.parentFile, "model-integrity.json")
        require(trustGate.verify(modelFile, metadataFile)) {
            "Model yayıncı imzası ve dosya bütünlüğü doğrulanamadı; inference kapalı."
        }

        val candidate = Engine(
            EngineConfig(
                modelPath = modelFile.absolutePath,
                backend = Backend.CPU(),
                cacheDir = appContext.cacheDir.absolutePath
            )
        )
        var candidateConversation: com.google.ai.edge.litertlm.Conversation? = null
        try {
            candidate.initialize()
            candidateConversation = candidate.createConversation(
                ConversationConfig(maxOutputToken = MAX_OUTPUT_TOKENS)
            )
            engine = candidate
            conversation = candidateConversation
        } catch (error: Exception) {
            try {
                candidateConversation?.close()
            } catch (_: Exception) {
                // Preserve the original initialization failure.
            }
            try {
                candidate.close()
            } catch (_: Exception) {
                // Preserve the original initialization failure.
            }
            throw error
        }
    }

    fun generate(prompt: String): String = synchronized(lock) {
        require(prompt.isNotBlank() && prompt.length <= 8000) {
            "İstek boş olmamalı ve 8000 karakteri aşmamalıdır."
        }
        val activeConversation = conversation
            ?: throw IllegalStateException("LiteRT-LM konuşması yüklenmedi.")
        val response = activeConversation.sendMessage(prompt)
        response.text
    }

    fun unload() = synchronized(lock) {
        val activeConversation = conversation
        val activeEngine = engine
        conversation = null
        engine = null
        try {
            activeConversation?.close()
        } finally {
            activeEngine?.close()
        }
    }

    fun isLoaded(): Boolean = synchronized(lock) {
        engine != null && conversation != null
    }
}
