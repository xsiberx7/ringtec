package com.burteks.ai

import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test

class GroundedTeacherAnswerValidatorTest {
    private fun validRequest(): String {
        val source = JSONObject()
            .put("sourceId", "SRC-TEXTILE-01")
            .put("title", "Textile reference")
            .put("publisher", "Example publisher")
            .put("sourceUrl", "https://example.org/reference")
        val evidence = JSONObject()
            .put("claimId", "CLM-TEXTILE-01")
            .put("statement", "Reviewed textile statement.")
            .put("sources", JSONArray().put(source))
        return JSONObject()
            .put("mode", "GROUNDED_GENERATION")
            .put("usageScope", "GROUNDED_TEACHER_REQUEST")
            .put("query", "What is yarn?")
            .put("asOf", "2026-11-23")
            .put("outputFormat", JSONObject()
                .put("type", "JSON")
                .put("schema", JSONObject()
                    .put("answer", "string")
                    .put("citationIds", "string[]")))
            .put("citationPolicy", JSONObject()
                .put("required", true)
                .put("allowedIds", JSONArray()
                    .put("CLM-TEXTILE-01")
                    .put("SRC-TEXTILE-01"))
                .put("unsupportedClaims", "DO_NOT_INVENT")
                .put("insufficientEvidence", "REFUSE_TO_GUESS"))
            .put("evidence", JSONArray().put(evidence))
            .toString()
    }

    private fun validResponse(): String = JSONObject()
        .put("answer", "İplik, tekstil üretiminde kullanılan lif yapısıdır.")
        .put("citationIds", JSONArray().put("CLM-TEXTILE-01").put("SRC-TEXTILE-01"))
        .toString()

    @Test
    fun acceptsAnswerWithAllowedClaimAndDirectSourceCitation() {
        val result = JSONObject(GroundedTeacherAnswerValidator.validate(validRequest(), validResponse()))
        assertEquals("İplik, tekstil üretiminde kullanılan lif yapısıdır.", result.getString("answer"))
        assertEquals(2, result.getJSONArray("citationIds").length())
    }

    @Test
    fun rejectsMalformedJson() {
        assertThrows(IllegalArgumentException::class.java) {
            GroundedTeacherAnswerValidator.validate(validRequest(), "not-json")
        }
    }

    @Test
    fun rejectsUnexpectedOutputFields() {
        val response = JSONObject(validResponse()).put("debug", "extra").toString()
        assertThrows(IllegalArgumentException::class.java) {
            GroundedTeacherAnswerValidator.validate(validRequest(), response)
        }
    }

    @Test
    fun rejectsCitationNotAllowedByRequest() {
        val response = JSONObject()
            .put("answer", "Açıklama")
            .put("citationIds", JSONArray().put("SRC-UNTRUSTED"))
            .toString()
        assertThrows(IllegalArgumentException::class.java) {
            GroundedTeacherAnswerValidator.validate(validRequest(), response)
        }
    }

    @Test
    fun rejectsClaimOnlyCitationWithoutDirectSource() {
        val response = JSONObject()
            .put("answer", "Açıklama")
            .put("citationIds", JSONArray().put("CLM-TEXTILE-01"))
            .toString()
        assertThrows(IllegalArgumentException::class.java) {
            GroundedTeacherAnswerValidator.validate(validRequest(), response)
        }
    }

    @Test
    fun rejectsDuplicateCitations() {
        val response = JSONObject()
            .put("answer", "Açıklama")
            .put("citationIds", JSONArray()
                .put("SRC-TEXTILE-01")
                .put("SRC-TEXTILE-01"))
            .toString()
        assertThrows(IllegalArgumentException::class.java) {
            GroundedTeacherAnswerValidator.validate(validRequest(), response)
        }
    }

    @Test
    fun rejectsEmptyOrOversizedAnswer() {
        for (answer in listOf("", "x".repeat(8001))) {
            val response = JSONObject()
                .put("answer", answer)
                .put("citationIds", JSONArray().put("SRC-TEXTILE-01"))
                .toString()
            assertThrows(IllegalArgumentException::class.java) {
                GroundedTeacherAnswerValidator.validate(validRequest(), response)
            }
        }
    }

    @Test
    fun rejectsResponseWithoutEvidenceGroundedRequest() {
        val response = validResponse()
        assertThrows(IllegalArgumentException::class.java) {
            GroundedTeacherAnswerValidator.validate("{}", response)
        }
    }

    @Test
    fun rejectsNonStringCitationValues() {
        val response = JSONObject()
            .put("answer", "Açıklama")
            .put("citationIds", JSONArray().put(17).put("SRC-TEXTILE-01"))
            .toString()
        assertThrows(IllegalArgumentException::class.java) {
            GroundedTeacherAnswerValidator.validate(validRequest(), response)
        }
    }
}
