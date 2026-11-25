# Stage 13 — Progressive Web App and offline shell

## Delivered
- Added a Turkish RINGTEX web-app manifest with standalone display mode and application metadata.
- Added a scalable SVG application icon.
- Added a service worker that precaches the app shell and all local runtime modules.
- Added offline navigation fallback to the cached application entry point.
- Added service-worker registration guarded for browser support and non-file origins.
- Added automated checks for manifest metadata, offline module coverage and registration guards.

## Platform notes
- Service workers require a secure context (HTTPS or localhost); opening index.html directly as a file will not enable offline support.
- This stage establishes an installable PWA foundation. It is not yet a signed native Android APK/AAB.
- Android packaging, app signing, device testing and update-channel design remain release work.

## Verification
- The Node.js CI suite checks manifest and service-worker configuration.
- Browser installation/offline behavior must still be smoke-tested on an HTTPS deployment and a physical Android device.
