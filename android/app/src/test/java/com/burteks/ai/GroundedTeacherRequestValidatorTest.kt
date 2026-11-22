package com.burteks.ai

import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class GroundedTeacherRequestValidatorTest {
    private fun validRequest(): JSONObject {
        val evidence = JSONArray().put(
            JSONObject()
                .put("claimId", "CLM-TEXTILE-01")
                .put("statement", "Reviewed educational textile reference.")
                .put(
                    "sources",
                    JSONArray().put(
                        JSONObject()
                            .put("sourceId", "SRC-TEXTILE-01")
                            .put("title", "Textile reference")
                            .put("publisher", "Example publisher")
                            .put("sourceUrl", "https://example.org/textile-reference")
                    )
                )
        )
        return JSONObject()
            .put("mode", "GROUNDED_GENERATION")
            .put("usageScope", "GROUNDED_TEACHER_REQUEST")
            .put("query", "What is yarn?")
            .put("asOf", "2026-11-23")
            .put(
                "outputFormat",
                JSONObject()
                    .put("type", "JSON")
                    .put(
                        "schema",
                        JSONObject()
                            .put("answer", "string")
                            .put("citationIds", "string[]")
                    )
            )
            .put(
                "citationPolicy",
                JSONObject()
                    .put("required", true)
                    .put("allowedIds", JSONArray().put("CLM-TEXTILE-01").put("SRC-TEXTILE-01"))
                    .put("unsupportedClaims", "DO_NOT_INVENT")
                    .put("insufficientEvidence", "REFUSE_TO_GUESS")
            )
            .put("evidence", evidence)
    }

    @Test
    fun acceptsCompleteEvidenceGroundedRequest() {
        assertTrue(GroundedTeacherRequestValidator.isValid(validRequest().toString()))
    }

    @Test
    fun rejectsFreeFormPrompt() {
        assertFalse(GroundedTeacherRequestValidator.isValid("Explain yarn manufacturing."))
    }

    @Test
    fun rejectsAllowedCitationIdsThatDoNotMatchEvidence() {
        val request = validRequest()
        request.getJSONObject("citationPolicy")
            .put("allowedIds", JSONArray().put("CLM-TEXTILE-01").put("SRC-OTHER"))
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun rejectsInsecureEvidenceSourceUrl() {
        val request = validRequest()
        request.getJSONArray("evidence")
            .getJSONObject(0)
            .getJSONArray("sources")
            .getJSONObject(0)
            .put("sourceUrl", "http://example.org/textile-reference")
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun rejectsEvidenceWithoutSource() {
        val request = validRequest()
        request.getJSONArray("evidence")
            .getJSONObject(0)
            .put("sources", JSONArray())
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun rejectsOversizedPayload() {
        assertFalse(GroundedTeacherRequestValidator.isValid("x".repeat(7601)))
    }
    @Test
    fun rejectsEvidenceSourceWithEmbeddedCredentials() {
        val request = validRequest()
        request.getJSONArray("evidence")
            .getJSONObject(0)
            .getJSONArray("sources")
            .getJSONObject(0)
            .put("sourceUrl", "https://user:password@example.org/textile-reference")
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun rejectsQueryLongerThanTeacherLimit() {
        val request = validRequest().put("query", "x".repeat(121))
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun rejectsDuplicateAllowedCitationIds() {
        val request = validRequest()
        request.getJSONObject("citationPolicy")
            .put("allowedIds", JSONArray().put("CLM-TEXTILE-01").put("CLM-TEXTILE-01"))
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun rejectsLowercaseOrMalformedCitationIdentifiers() {
        val request = validRequest()
        request.getJSONObject("citationPolicy")
            .put("allowedIds", JSONArray().put("claim-textile-01").put("SRC-TEXTILE-01"))
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun rejectsEvidenceWithTooManySourceEntries() {
        val request = validRequest()
        val sources = JSONArray()
        repeat(9) { index ->
            sources.put(
                JSONObject()
                    .put("sourceId", "SRC-TEXTILE-$index")
                    .put("title", "Reference $index")
                    .put("publisher", "Publisher")
                    .put("sourceUrl", "https://example.org/$index")
            )
        }
        val item = request.getJSONArray("evidence").getJSONObject(0)
        item.put("sources", sources)
        val ids = JSONArray().put("CLM-TEXTILE-01")
        repeat(9) { index -> ids.put("SRC-TEXTILE-$index") }
        request.getJSONObject("citationPolicy").put("allowedIds", ids)
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun rejectsImpossibleCalendarDate() {
        val request = validRequest().put("asOf", "2026-02-30")
        assertFalse(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

    @Test
    fun acceptsLeapDayWhenCalendarValid() {
        val request = validRequest().put("asOf", "2024-02-29")
        assertTrue(GroundedTeacherRequestValidator.isValid(request.toString()))
    }

}
