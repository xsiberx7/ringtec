# Stage 523 — Android Emulator Smoke Test

- App version: 0.3.73-dev (Android versionCode 67).
- Adds Android instrumentation runner and test dependencies.
- Adds a startup smoke test that launches MainActivity and verifies the WebView app shell title, app-main/app-nav nodes and displayed version.
- GitHub Android workflow installs API 35 emulator components and runs connectedDebugAndroidTest on a hosted emulator.
- Emulator tests run in GitHub Actions; this change does not claim a run passed until the workflow result is observed.
- No APK or intermediate downloadable package is delivered.
