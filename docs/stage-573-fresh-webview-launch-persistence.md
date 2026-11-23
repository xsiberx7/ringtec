# Stage 573 — Fresh WebView launch persistence

## Scope
Extend the Android local-storage persistence acceptance test from Activity recreation to a complete Activity finish followed by a fresh Activity and WebView launch.

## Coverage
- Academy lesson completion is written to the app-origin WebView localStorage.
- Technical Knowledge Center source draft is written to the same app-origin storage.
- Existing Activity recreation checks remain in place.
- The original ActivityScenario is closed. A new MainActivity is launched, which creates a new WebView instance.
- The new WebView navigates to Academy and Knowledge routes and verifies both records are still reflected in the UI.

## Explicit limitation
This test verifies persistence across a fresh Activity/WebView launch while the Android application process remains available to the instrumentation runner. It does not force-stop or kill the application process and must not be described as process-death acceptance.

## Validation status
- Test implementation committed on stage-573-fresh-webview-launch-persistence.
- Android emulator instrumentation, CI, and physical-device acceptance have not yet been confirmed for this stage.
- No APK or ZIP is distributed at this intermediate stage.

## Scope guard
This is local educational progress and technical-reference draft storage only. It does not add live factory operations, inventory, orders, production, quality, maintenance, or other business-operational records.
