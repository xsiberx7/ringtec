# Stage 11 — Source-aware technical teacher foundation

## Delivered
- Added a deterministic retrieval layer that maps Turkish textile terms to stable RINGTEX formula IDs.
- Added source-aware retrieval for technical knowledge records.
- Only knowledge records with VERIFIED status and exclusively VERIFIED linked sources can be presented as source-backed answers.
- Formula references preserve their own documentation status and assumptions; a formula match is not described as an independently verified standard.
- Unknown topics return an explicit no-match response rather than invented machine settings, technical values or standards.
- Added question validation (non-empty, maximum 1,000 characters).
- Added a dedicated in-app technical teacher screen with a question field, response area, confidence label and reference IDs.
- The UI labels this implementation accurately as local retrieval, not a connected generative AI service.

## Deliberate limitations
- No external AI API, credentials, user account data or factory connection is introduced.
- The knowledge registry and source registry remain empty until actual technical documents are reviewed.
- No automatic technical advice is generated for topics absent from the reviewed catalogue.

## Verification
- Added tests for Turkish term retrieval, stable formula IDs, unverified-source exclusion, no-match behavior and input validation.
- Run `npm test` in a Node.js environment before release. This environment did not execute the tests; no passing result is claimed.
- Browser interaction, Android packaging and device testing remain outstanding.
