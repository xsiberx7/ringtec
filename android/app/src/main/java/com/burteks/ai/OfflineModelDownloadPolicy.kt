package com.burteks.ai

import java.net.URI
import java.util.Locale

/**
 * Fail-closed rules shared by a future remote model downloader.
 *
 * The caller must supply a narrowly scoped, app-controlled exact-host allowlist.
 * This class deliberately does not define a production host: the current Drive
 * viewer URL has not been validated as a stable direct-download endpoint.
 */
internal object OfflineModelDownloadPolicy {
    private val CONTENT_RANGE = Regex("^bytes ([0-9]+)-([0-9]+)/([0-9]+)$")

    fun validateHttpsUrl(candidate: String, allowedHosts: Set<String>): URI? {
        if (candidate.isBlank() || candidate.length > 8_192 || allowedHosts.isEmpty()) return null
        return try {
            val uri = URI(candidate)
            val host = uri.host?.lowercase(Locale.ROOT) ?: return null
            val allowed = allowedHosts.any { configured ->
                configured.isNotBlank() &&
                    !configured.contains('*') &&
                    host == configured.lowercase(Locale.ROOT)
            }
            if (!uri.scheme.equals("https", ignoreCase = true) ||
                uri.isOpaque ||
                uri.rawUserInfo != null ||
                (uri.port != -1 && uri.port != 443) ||
                uri.rawFragment != null ||
                uri.rawPath.isNullOrBlank() ||
                !allowed
            ) return null
            uri.normalize()
        } catch (_: Exception) {
            null
        }
    }

    /** Resolves relative redirects, then applies the same exact-host policy. */
    fun resolveAllowedRedirect(
        currentUrl: String,
        location: String,
        allowedHosts: Set<String>
    ): URI? {
        if (location.isBlank() || location.length > 8_192) return null
        val current = validateHttpsUrl(currentUrl, allowedHosts) ?: return null
        return try {
            val resolved = current.resolve(URI(location))
            validateHttpsUrl(resolved.toASCIIString(), allowedHosts)
        } catch (_: Exception) {
            null
        }
    }

    /**
     * Requires enough free space for the missing bytes plus a safety reserve.
     * Unknown/negative filesystem capacity fails closed.
     */
    fun hasSufficientStorage(
        availableBytes: Long,
        existingPartialBytes: Long,
        expectedBytes: Long,
        reserveBytes: Long
    ): Boolean {
        if (availableBytes < 0L || existingPartialBytes < 0L ||
            expectedBytes <= 0L || reserveBytes < 0L ||
            existingPartialBytes > expectedBytes
        ) return false
        val remainingBytes = expectedBytes - existingPartialBytes
        if (remainingBytes > Long.MAX_VALUE - reserveBytes) return false
        return availableBytes >= remainingBytes + reserveBytes
    }

    /** A complete download must be a 200 response with the exact pinned size. */
    fun acceptsFullResponse(statusCode: Int, contentLength: Long?, expectedBytes: Long): Boolean =
        expectedBytes > 0L && statusCode == 200 && contentLength == expectedBytes

    /**
     * A resumed download must be a valid 206 response beginning at the exact
     * local offset and declaring the exact pinned total size.
     */
    fun acceptsResumeResponse(
        statusCode: Int,
        requestedOffset: Long,
        contentRange: String?,
        contentLength: Long?,
        expectedBytes: Long
    ): Boolean {
        if (statusCode != 206 || expectedBytes <= 0L ||
            requestedOffset <= 0L || requestedOffset >= expectedBytes ||
            contentRange.isNullOrBlank() || contentLength == null || contentLength <= 0L
        ) return false

        val match = CONTENT_RANGE.matchEntire(contentRange.trim()) ?: return false
        return try {
            val start = match.groupValues[1].toLong()
            val end = match.groupValues[2].toLong()
            val total = match.groupValues[3].toLong()
            start == requestedOffset &&
                end >= start &&
                end == total - 1L &&
                total == expectedBytes &&
                contentLength == end - start + 1L
        } catch (_: NumberFormatException) {
            false
        }
    }
}
