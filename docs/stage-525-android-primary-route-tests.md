# Stage 525 — Android primary route smoke tests

## Changes
- Extended the Android instrumentation smoke test to cover the five primary application routes: calculations, academy, knowledge, teacher, and home.
- Each route check changes the WebView hash, allows the hash-change render cycle to complete, then verifies the expected screen heading and active navigation link.
- Kept the startup-shell check and synchronized app/Android package version metadata to `0.3.75-dev` (Android versionCode `69`).
- Updated the Android CI APK badging assertion to require the new version metadata.

## Scope and safety
These are UI navigation smoke checks only. They do not submit operational data, control machinery, or test live factory workflows.

## Verification status
The source and workflow configuration were committed. A GitHub Actions emulator run has not been observed or independently verified in this stage; therefore no emulator pass is claimed.
