package com.burteks.ai

import org.junit.Assert.*
import org.junit.Test
import java.net.URI

class OAuthCallbackContractTest {
    private val expected = URI("burteksai://auth/callback")

    @Test fun acceptsCodeWithMatchingState() {
        val result = OAuthCallbackContract.parse("burteksai://auth/callback?code=abc123&state=nonce", expected, "nonce")
        assertEquals("abc123", result?.code)
        assertNull(result?.error)
    }

    @Test fun rejectsWrongState() {
        assertNull(OAuthCallbackContract.parse("burteksai://auth/callback?code=abc&state=wrong", expected, "nonce"))
    }

    @Test fun rejectsUnexpectedHostAndPath() {
        assertNull(OAuthCallbackContract.parse("burteksai://other/callback?code=x&state=nonce", expected, "nonce"))
        assertNull(OAuthCallbackContract.parse("burteksai://auth/other?code=x&state=nonce", expected, "nonce"))
    }

    @Test fun rejectsDuplicateParametersAndFragment() {
        assertNull(OAuthCallbackContract.parse("burteksai://auth/callback?code=x&state=nonce&state=nonce", expected, "nonce"))
        assertNull(OAuthCallbackContract.parse("burteksai://auth/callback?code=x&state=nonce#token", expected, "nonce"))
    }

    @Test fun returnsProviderErrorWithoutCode() {
        val result = OAuthCallbackContract.parse("burteksai://auth/callback?error=access_denied&state=nonce", expected, "nonce")
        assertNull(result?.code)
        assertEquals("access_denied", result?.error)
    }

    @Test fun rejectsMalformedAndOverlongInputs() {
        assertNull(OAuthCallbackContract.parse("not a uri", expected, "nonce"))
        assertNull(OAuthCallbackContract.parse("burteksai://auth/callback?code=x&state=nonce", expected, ""))
        assertNull(OAuthCallbackContract.parse("burteksai://auth/callback?code=" + "x".repeat(2049) + "&state=nonce", expected, "nonce"))
    }
}
