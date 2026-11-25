# Stage 16 — Android build verification and artifact retention
- Node CI uses npm dependency caching.
- Android build uses npm ci for lockfile-based reproducibility.
- CI checks that the debug APK exists and is non-empty.
- Successful builds upload the debug APK as a short-lived GitHub Actions artifact (7-day retention).
- Artifact is for CI verification/testing only, not a signed release build.
- Physical installation and compatibility testing remain necessary.
