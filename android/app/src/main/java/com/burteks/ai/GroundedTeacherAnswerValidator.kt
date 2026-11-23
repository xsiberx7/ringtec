package com.burteks.ai

import org.json.JSONArray
import org.json.JSONObject

/**
 * Native defense-in-depth validation for model output.
 * Only the exact JSON contract and citations authorized by the request are returned.
 */
internal object GroundedTeacherAnswerValidator {
    private const val MAX_ANSWER_CHARS = 8000
    private const val MAX_CITATIONS = 128

    fun validate(requestPayload: String, responsePayload: String): String {
        require(GroundedTeacherRequestValidator.isValid(requestPayload)) {
            "Geçerli ve kanıtlı öğretmen isteği olmadan yanıt kabul edilmez."
        }
        require(responsePayload.isNotBlank() && responsePayload.length <= 12_000) {
            "Model yanıtı boş veya izin verilen boyut sınırının dışında."
        }

        val request = JSONObject(requestPayload)
        val policy = request.getJSONObject("citationPolicy")
        val allowedIds = mutableSetOf<String>()
        val sourceIds = mutableSetOf<String>()
        val allowedArray = policy.getJSONArray("allowedIds")
        for (index in 0 until allowedArray.length()) {
            allowedIds.add(allowedArray.getString(index))
        }

        val evidence = request.getJSONArray("evidence")
        for (index in 0 until evidence.length()) {
            val sources = evidence.getJSONObject(index).getJSONArray("sources")
            for (sourceIndex in 0 until sources.length()) {
                sourceIds.add(sources.getJSONObject(sourceIndex).getString("sourceId"))
            }
        }

        val response = try {
            JSONObject(responsePayload)
        } catch (_: Exception) {
            throw IllegalArgumentException("Model yanıtı geçerli JSON nesnesi değil.")
        }
        val keys = mutableSetOf<String>()
        val iterator = response.keys()
        while (iterator.hasNext()) keys.add(iterator.next())
        require(keys == setOf("answer", "citationIds")) {
            "Model yanıtı yalnızca answer ve citationIds alanlarını içermelidir."
        }

        val answerValue = response.opt("answer")
        require(answerValue is String && answerValue.isNotBlank() &&
            answerValue.length <= MAX_ANSWER_CHARS) {
            "Model yanıtının answer alanı boş veya 8.000 karakterden uzun."
        }

        val citations = response.optJSONArray("citationIds")
            ?: throw IllegalArgumentException("citationIds bir dizi olmalıdır.")
        require(citations.length() in 1..MAX_CITATIONS) {
            "Yanıt 1 ile 128 arasında atıf kimliği içermelidir."
        }

        val seen = mutableSetOf<String>()
        val normalizedCitations = JSONArray()
        var containsSourceCitation = false
        for (index in 0 until citations.length()) {
            val value = citations.opt(index)
            require(value is String && value.matches(Regex("[A-Z0-9][A-Z0-9._-]{1,63}"))) {
                "Atıf kimliği geçersiz biçimde."
            }
            require(value in allowedIds) {
                "Model, istekte izin verilmeyen bir atıf kimliği kullandı."
            }
            require(seen.add(value)) {
                "Atıf kimlikleri tekrar edemez."
            }
            if (value in sourceIds) containsSourceCitation = true
            normalizedCitations.put(value)
        }
        require(containsSourceCitation) {
            "Yanıt en az bir doğrudan kaynak kimliğine atıf yapmalıdır."
        }

        return JSONObject()
            .put("answer", answerValue)
            .put("citationIds", normalizedCitations)
            .toString()
    }
}
