# Stage 528 — Glossary normalization and Android CI repair

## Changes
- Fixed the glossary search normalizer's escaped Unicode combining-mark, Unicode letter/number, and whitespace-token expressions. Existing regression cases cover Turkish diacritics, ASCII transliteration, English aliases, and term ranking.
- Removed an unmatched closing parenthesis from the Android model trust-gate verification expression.
- Updated Android contracts to verify the current P-256 pure-JVM verifier boundary, URI-based model staging followed by a separate signed-manifest step, the LiteRT response contents API, and grounded teacher payload handoff.
- Replaced historical service-worker cache literals in tests with checks against the active cache declaration.
- Synchronized app version 0.3.78-dev, Android versionCode 72, Android versionName 0.3.78-dev, APK badging assertion, and service-worker cache burteks-ai-shell-v17.

## Scope and trust
- No live factory stock, order, production, quality, maintenance, operational record, or machine-control capability was added.
- Seeded glossary entries remain DRAFT and technical claims remain UNVERIFIED until explicit human source review.
- No publisher key, signed model artifact, signing secret, or physical-device result was fabricated.

## Verification
- This change addresses the 17 backend contract failures observed in CI #1473 and the Kotlin syntax error previously reported by Android CI.
- The new backend and Android CI runs must complete before a pass is claimed. Emulator results and physical-device validation remain separate acceptance evidence.
