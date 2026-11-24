package com.burteks.ai

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class OfflineModelDownloadPolicyTest {
    private val hosts = setOf("downloads.example.org", "cdn.example.org")
    private val expectedBytes = 1_000L

    @Test
    fun acceptsHttpsUrlOnExactAllowlistedHost() {
        val uri = OfflineModelDownloadPolicy.validateHttpsUrl(
            "https://downloads.example.org/models/model.litertlm?version=1",
            hosts
        )
        assertNotNull(uri)
        assertTrue(uri?.host.equals("downloads.example.org", ignoreCase = true))
    }

    @Test
    fun rejectsHttpUrl() {
        assertNull(OfflineModelDownloadPolicy.validateHttpsUrl("http://downloads.example.org/model", hosts))
    }

    @Test
    fun rejectsHostOutsideExactAllowlist() {
        assertNull(OfflineModelDownloadPolicy.validateHttpsUrl("https://evil-downloads.example.org/model", hosts))
    }

    @Test
    fun rejectsWildcardAllowlistEntries() {
        assertNull(
            OfflineModelDownloadPolicy.validateHttpsUrl(
                "https://cdn.example.org/model",
                setOf("*.example.org")
            )
        )
    }

    @Test
    fun rejectsEmbeddedCredentials() {
        assertNull(
            OfflineModelDownloadPolicy.validateHttpsUrl(
                "https://user:pass@downloads.example.org/model",
                hosts
            )
        )
    }

    @Test
    fun rejectsNonStandardPorts() {
        assertNull(OfflineModelDownloadPolicy.validateHttpsUrl("https://downloads.example.org:8443/model", hosts))
        assertNull(OfflineModelDownloadPolicy.validateHttpsUrl("https://downloads.example.org:80/model", hosts))
    }

    @Test
    fun rejectsFragmentAndEmptyAllowlist() {
        assertNull(OfflineModelDownloadPolicy.validateHttpsUrl("https://downloads.example.org/model#part", hosts))
        assertNull(OfflineModelDownloadPolicy.validateHttpsUrl("https://downloads.example.org/model", emptySet()))
    }

    @Test
    fun resolvesRelativeRedirectOnAllowlistedHost() {
        val uri = OfflineModelDownloadPolicy.resolveAllowedRedirect(
            "https://downloads.example.org/models/model",
            "../releases/model.bin",
            hosts
        )
        assertEquals("https://downloads.example.org/releases/model.bin", uri?.toString())
    }

    @Test
    fun rejectsRedirectToUnlistedHost() {
        assertNull(
            OfflineModelDownloadPolicy.resolveAllowedRedirect(
                "https://downloads.example.org/model",
                "https://untrusted.example.net/model",
                hosts
            )
        )
    }

    @Test
    fun acceptsOnlyExactFullResponse() {
        assertTrue(OfflineModelDownloadPolicy.acceptsFullResponse(200, expectedBytes, expectedBytes))
        assertFalse(OfflineModelDownloadPolicy.acceptsFullResponse(206, expectedBytes, expectedBytes))
        assertFalse(OfflineModelDownloadPolicy.acceptsFullResponse(200, expectedBytes - 1, expectedBytes))
        assertFalse(OfflineModelDownloadPolicy.acceptsFullResponse(200, null, expectedBytes))
    }

    @Test
    fun acceptsMatchingResumeRange() {
        assertTrue(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, 400L, "bytes 400-999/1000", 600L, expectedBytes
            )
        )
    }

    @Test
    fun rejectsWrongResumeOffsetOrTotal() {
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, 400L, "bytes 399-999/1000", 601L, expectedBytes
            )
        )
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, 400L, "bytes 400-999/1200", 600L, expectedBytes
            )
        )
    }

    @Test
    fun rejectsWrongStatusOrBodyLengthForResume() {
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                200, 400L, "bytes 400-999/1000", 600L, expectedBytes
            )
        )
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, 400L, "bytes 400-999/1000", 599L, expectedBytes
            )
        )
    }

    @Test
    fun rejectsMalformedAndOverflowingContentRange() {
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, 400L, "bytes */1000", 600L, expectedBytes
            )
        )
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, 400L, "bytes 400-999999999999999999999/1000", 600L, expectedBytes
            )
        )
    }

    @Test
    fun acceptsCaseInsensitiveHttpsSchemeAndHost() {
        val uri = OfflineModelDownloadPolicy.validateHttpsUrl(
            "HTTPS://DOWNLOADS.EXAMPLE.ORG/model.litertlm",
            hosts
        )
        assertNotNull(uri)
        assertTrue(uri?.host.equals("downloads.example.org", ignoreCase = true))
    }

    @Test
    fun rejectsTrailingDotHostAndUntrustedRedirectScheme() {
        assertNull(
            OfflineModelDownloadPolicy.validateHttpsUrl(
                "https://downloads.example.org./model.litertlm",
                hosts
            )
        )
        assertNull(
            OfflineModelDownloadPolicy.resolveAllowedRedirect(
                "https://downloads.example.org/model.litertlm",
                "http://cdn.example.org/model.litertlm",
                hosts
            )
        )
    }

    @Test
    fun rejectsResumeRangeThatDoesNotEndAtPinnedFinalByte() {
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, 400L, "bytes 400-998/1000", 599L, expectedBytes
            )
        )
    }

    @Test
    fun rejectsResumeOffsetAtOrBeyondExpectedFileSize() {
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, expectedBytes, "bytes 1000-1000/1000", 1L, expectedBytes
            )
        )
        assertFalse(
            OfflineModelDownloadPolicy.acceptsResumeResponse(
                206, expectedBytes + 1L, "bytes 1001-1001/1000", 1L, expectedBytes
            )
        )
    }

    @Test
    fun storagePreflightAccountsForPartialBytesAndSafetyReserve() {
        assertTrue(OfflineModelDownloadPolicy.hasSufficientStorage(700L, 400L, 1_000L, 200L))
        assertFalse(OfflineModelDownloadPolicy.hasSufficientStorage(599L, 400L, 1_000L, 200L))
        assertFalse(OfflineModelDownloadPolicy.hasSufficientStorage(-1L, 0L, 1_000L, 0L))
        assertFalse(OfflineModelDownloadPolicy.hasSufficientStorage(1_000L, -1L, 1_000L, 0L))
        assertFalse(OfflineModelDownloadPolicy.hasSufficientStorage(1_000L, 0L, 1_000L, -1L))
        assertFalse(OfflineModelDownloadPolicy.hasSufficientStorage(Long.MAX_VALUE, 0L, Long.MAX_VALUE, 1L))
    }

}
