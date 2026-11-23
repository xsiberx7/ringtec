# Stage 574 — Bounded Android emulator CI execution

## Change
- Android CI job receives a 45-minute timeout.
- The emulator instrumentation step receives a 30-minute timeout.
- Emulator boot wait is capped at 600 seconds.
- Emulator animations are disabled to reduce UI automation variability.
- Gradle instrumentation runs with `--no-daemon --stacktrace` to improve diagnostic output.

## Why
The Stage 572 Android CI run completed Node tests and debug/release builds but remained in the emulator instrumentation step. The GitHub job summary exposed the active step but the live job log endpoint returned a not-found response while the job was still running. A bounded timeout prevents indefinite waiting and yields a terminal CI result.

## Validation and limitations
- Workflow configuration was updated on `stage-574-bounded-android-emulator-ci`.
- This configuration change has not yet been exercised by a new workflow run.
- Existing Stage 572 emulator instrumentation remains unresolved; no pass/fail conclusion is claimed.
- Stage 573 fresh Activity/WebView launch test is not yet CI-verified.
- Physical Android device acceptance remains pending.

## Scope
No app feature or data scope is expanded. BURTEKS-AI remains a textile education, technical reference, calculation, theoretical simulation, and AI technical-teacher platform. It does not manage live factory operations or business records. No intermediate APK or ZIP is distributed.
