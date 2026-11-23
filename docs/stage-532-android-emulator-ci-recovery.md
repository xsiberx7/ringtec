# Stage 532 — Android emulator CI software acceleration recovery

## Problem found

Stage 530 Android CI successfully completed the debug and release builds, but the emulator never started. The runner log reported:

- `Software CPU emulation (-accel off) is not supported.`
- A hardware CPU accelerator was required unless software translation was explicitly enabled.
- ADB consequently could not find `emulator-5554`, and the emulator boot timed out.

This was an infrastructure configuration failure, not a Kotlin test failure. No instrumentation test result was produced.

## Change

The Android emulator workflow now sets `ANDROID_I_WANT_MY_TCG: 'yes'` for the emulator-runner step. This follows the emulator's own diagnostic and explicitly permits its software CPU translation path when hosted Linux hardware acceleration is unavailable.

The same workflow correction is applied to `main` and the Stage 531 pull-request branch so both CI paths use the same emulator startup configuration.

## Verification status

- Stage 530 debug/release build: passed.
- Stage 530 emulator instrumentation: not executed; emulator startup failed.
- Stage 531 backend CI: passed.
- Stage 531 Android build and instrumentation: pending rerun with corrected emulator configuration.
- APK content verification: pending a successful Android job.
- No physical-device inference or production release readiness is claimed.

## Scope

This is CI-only infrastructure configuration. It does not change app behavior, permissions, Android versioning, model trust policy, or the educational-only product scope.
