# Stage 655 — TEXORA quality API response contract

The app-side contract module at `src/app/texora-quality-api-contract.js` defines a stable response envelope for the quality-report list and detail flows.

## Success envelope

- `schema_version`: integer contract version (currently 1).
- `ok`: true.
- `data`: endpoint payload; list responses require `items` and `page`.
- `meta`: optional metadata.

## Error envelope

- `schema_version`: integer contract version.
- `ok`: false.
- `error.code`: one of UNAUTHENTICATED, FORBIDDEN, INVALID_REQUEST, NOT_FOUND, RATE_LIMITED, UNAVAILABLE, INTERNAL.
- `error.message`: safe user-facing message; must not contain credentials, SQL, stack traces or private record contents.
- `error.request_id`: optional correlation identifier.

Unknown server error codes are mapped to INTERNAL by the client helper. A schema version mismatch is surfaced as an incompatibility rather than guessed or silently coerced.

## UI states

The pure state helper distinguishes idle, loading, error, empty, not_found and ready. Empty list results are not treated as failures. A missing detail record is distinct from a network/server error.

## Security and scope

This module validates and classifies response data; it does not perform network requests, authenticate users, authorize records, or expose service credentials. The server remains responsible for authentication, authorization, rate limiting, and safe error messages. This module does not add live factory-operation data or controls.

## Verification

Automated Node tests cover valid list envelopes, malformed/version-mismatched responses, unknown error codes, and UI state classification. Run with `npm test` in a Node.js 20+ environment.
