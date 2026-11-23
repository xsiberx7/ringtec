# Stage 528 — Technical knowledge claim lifecycle tests

## Changes
- Updated the Android shell smoke test to expect the current app version, 0.3.78-dev.
- Added an Android instrumentation scenario that creates a local educational source draft, creates a technical claim linked to that source, checks the claim appears in the review queue, records a local review, and revokes that review.
- The test verifies the claim returns to UNVERIFIED after review revocation.
- No app behavior, factory operational workflow, live machine control, or real inventory/order/production tracking was added.

## Verification status
The test source was committed. A successful emulator execution has not yet been confirmed. The test intentionally reports failure if the UI forms, source association, review queue, or revoke action do not behave as expected.
