# Stage 14 — Capacitor Android packaging foundation

- Added Capacitor Android and CLI dependencies.
- Configured app ID `com.ringtex.textile`, display name and web root.
- Added Android sync/open npm scripts.
- Added pull-request Android CI job to install dependencies, generate the Android project and build a debug APK on GitHub's Android-capable runner.
- Added tests validating native configuration and package scripts.
- Debug build is not signed for release distribution. This stage does not claim that a production APK is ready.
- Test actual installation, offline behavior, permissions and device compatibility separately.
