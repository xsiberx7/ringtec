# Stage 526 — Android Academy and knowledge interactions

## Changes
- Added an Android instrumentation check that toggles a local Academy lesson completion state and verifies the UI state changes.
- The Academy assessment test selects an answer in each rendered question, submits the form, and checks that an assessment result is produced.
- Added a Technical Knowledge screen interaction test that submits a uniquely identified local source draft and verifies it appears in the source list.
- Made the progress assertion state-relative and the source ID unique so repeated emulator runs do not depend on previous local test state.
- Updated app configuration, Android package metadata, and CI badging assertion to `0.3.76-dev` / versionCode `70`.

## Scope
All tested records are local educational drafts or learning progress. The tests do not exercise live factory records, production workflows, or machine controls.

## Verification status
The instrumentation source and CI configuration were committed. No successful GitHub Actions emulator result has been confirmed in this stage, so the new tests are not reported as passing.
