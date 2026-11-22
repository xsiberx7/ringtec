package com.burteks.ai

import org.json.JSONArray
import org.json.JSONObject
import java.net.URI
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

/**
 * Native defense-in-depth validation for the evidence-grounded teacher request.
 * The WebView must never be able to use the offline model as a free-form prompt
 * endpoint that bypasses the reviewed local knowledge workflow.
 */
internal object GroundedTeacherRequestValidator {
    private const val MAX_REQUEST_CHARS = 7600
    private const val MAX_EVIDENCE_ITEMS = 32
    private const val MAX_ALLOWED_IDS = 128

    fun isValid(payload: String): Boolean {
        if (payload.isBlank() || payload.length > MAX_REQUEST_CHARS) return false
        return try {
            val request = JSONObject(payload)
            if (request.optString("mode") != "GROUNDED_GENERATION" ||
                request.optString("usageScope") != "GROUNDED_TEACHER_REQUEST"
            ) return false

            val query = request.optString("query")
            val asOf = request.optString("asOf")
            if (query.isBlank() || query.length > 120 || !isValidIsoDate(asOf)) return false

            val outputFormat = request.optJSONObject("outputFormat") ?: return false
            if (outputFormat.optString("type") != "JSON") return false
            val schema = outputFormat.optJSONObject("schema") ?: return false
            if (schema.optString("answer") != "string" ||
                schema.optString("citationIds") != "string[]"
            ) return false

            val policy = request.optJSONObject("citationPolicy") ?: return false
            if (!policy.optBoolean("required", false) ||
                policy.optString("unsupportedClaims") != "DO_NOT_INVENT" ||
                policy.optString("insufficientEvidence") != "REFUSE_TO_GUESS"
            ) return false

            val allowedIdsArray = policy.optJSONArray("allowedIds") ?: return false
            if (allowedIdsArray.length() !in 1..MAX_ALLOWED_IDS) return false
            val allowedIds = mutableSetOf<String>()
            for (index in 0 until allowedIdsArray.length()) {
                val id = allowedIdsArray.optString(index)
                if (!isIdentifier(id) || !allowedIds.add(id)) return false
            }

            val evidence = request.optJSONArray("evidence") ?: return false
            if (evidence.length() !in 1..MAX_EVIDENCE_ITEMS) return false
            val referencedIds = mutableSetOf<String>()
            val claimIds = mutableSetOf<String>()
            for (index in 0 until evidence.length()) {
                val item = evidence.optJSONObject(index) ?: return false
                val claimId = item.optString("claimId")
                val statement = item.optString("statement")
                if (!isIdentifier(claimId) || !claimIds.add(claimId) ||
                    claimId !in allowedIds || statement.isBlank() || statement.length > 2000
                ) return false
                referencedIds.add(claimId)

                val sources = item.optJSONArray("sources") ?: return false
                if (sources.length() !in 1..8) return false
                for (sourceIndex in 0 until sources.length()) {
                    val source = sources.optJSONObject(sourceIndex) ?: return false
                    val sourceId = source.optString("sourceId")
                    if (!isIdentifier(sourceId) || sourceId !in allowedIds ||
                        source.optString("title").isBlank() ||
                        source.optString("publisher").isBlank()
                    ) return false
                    val sourceUrl = source.optString("sourceUrl")
                    if (sourceUrl.isNotBlank()) {
                        val uri = URI(sourceUrl)
                        if (uri.scheme != "https" || uri.host.isNullOrBlank() ||
                            uri.userInfo != null
                        ) return false
                    }
                    referencedIds.add(sourceId)
                }
            }

            allowedIds == referencedIds
        } catch (_: Exception) {
            false
        }
    }

    private fun isValidIsoDate(value: String): Boolean {
        if (!value.matches(Regex("\\d{4}-\\d{2}-\\d{2}"))) return false
        return try {
            val formatter = SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).apply {
                isLenient = false
                timeZone = TimeZone.getTimeZone("UTC")
            }
            val parsed = formatter.parse(value) ?: return false
            formatter.format(parsed) == value
        } catch (_: Exception) {
            false
        }
    }

    private fun isIdentifier(value: String): Boolean =
        value.matches(Regex("[A-Z0-9][A-Z0-9._-]{1,63}"))
}
