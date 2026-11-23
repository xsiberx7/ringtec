package com.burteks.ai

import java.net.URI

/**
 * Strict parser for a future native OAuth callback. It deliberately does not
 * exchange codes, persist tokens, or accept a callback until a caller supplies
 * the exact registered callback URI and expected state.
 */
internal object OAuthCallbackContract {
    data class Result(val code: String?, val error: String?)

    fun parse(rawUri: String, expectedCallback: URI, expectedState: String): Result? {
        if (expectedState.isBlank() || expectedState.length > 256) return null
        val uri = try { URI(rawUri) } catch (_: Exception) { return null }
        if (!sameCallback(uri, expectedCallback)) return null
        if (uri.fragment.isNotEmpty()) return null
        val query = parseQuery(uri.rawQuery ?: return null) ?: return null
        val state = query["state"] ?: return null
        if (state != expectedState) return null
        val error = query["error"]
        if (error != null) {
            if (query.containsKey("code")) return null
            return Result(null, error.take(80))
        }
        val code = query["code"] ?: return null
        if (code.isBlank() || code.length > 2048) return null
        return Result(code, null)
    }

    private fun sameCallback(uri: URI, expected: URI): Boolean =
        uri.scheme.equals(expected.scheme, ignoreCase = true) &&
            uri.rawAuthority.equals(expected.rawAuthority, ignoreCase = true) &&
            uri.rawPath == expected.rawPath &&
            uri.rawFragment == expected.rawFragment &&
            uri.rawUserInfo == null

    private fun parseQuery(query: String): Map<String, String>? {
        val pairs = query.split("&")
        if (pairs.size > 20) return null
        val map = mutableMapOf<String, String>()
        for (pair in pairs) {
            if (pair.isEmpty()) continue
            val split = pair.split("=", limit = 2)
            val key = decode(split[0]) ?: return null
            val value = decode(split.getOrElse(1) { "" }) ?: return null
            if (key.isBlank() || map.containsKey(key)) return null
            map[key] = value
        }
        return map
    }

    private fun decode(value: String): String? = try {
        java.net.URLDecoder.decode(value, "UTF-8")
    } catch (_: Exception) { null }
}
