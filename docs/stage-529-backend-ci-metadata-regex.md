# Stage 529 — Backend CI metadata stream assertion

## Finding
The backend CI run failed in `offline model metadata is read through a stream-level size bound` (test 66 of 242). The Kotlin trust gate already reads metadata with `readMetadataBounded`, verifies the publisher signature, and re-reads metadata to detect changes during verification.

The contract test's regular expression used a double-escaped character class (`[\\s\\S]`) inside a JavaScript regex literal. That matches literal backslash/s and backslash/S characters rather than any character, so the assertion failed despite the implementation containing the expected sequence.

## Change
Corrected the regex character class to `[\s\S]`, preserving the intended assertion that publisher signature verification is followed by a bounded metadata re-read.

## Scope and safety
This is a test-only correction. No Android runtime behavior, model trust policy, release configuration, or application version was changed. The model trust gate remains fail-closed and requires a configured publisher verifier.

## Verification
The previous CI run reported 241 passing tests and one failure (test 66). The corrected GitHub Actions run completed successfully: backend build passed, all 242 backend tests passed (0 failed), and all 21 Textile Academy local-progress tests passed (0 failed). Android CI is tracked separately; this result does not claim an Android build or emulator pass.
