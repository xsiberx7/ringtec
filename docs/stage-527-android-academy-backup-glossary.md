# Stage 527 — Android Academy backup and glossary search

## Changes
- Added an Android instrumentation flow that marks a lesson complete, exports the Academy progress backup, clears local progress, imports the backup, and verifies the lesson state and success status are restored.
- The backup test explicitly accepts the app's confirmation prompt within the WebView test context; it does not access external files or network services.
- Added a glossary search test for the Turkish term query "iplik" and the YARN category filter.
- The glossary category assertion checks rendered term headings rather than definition text, because definitions may legitimately mention terms from other categories.
- Updated app configuration, Android package metadata, and CI package-badging assertion to `0.3.77-dev` / versionCode `71`.

## Scope
The tests cover local educational progress backups and the educational glossary only. They do not exercise live factory records, production workflows, inventory/order tracking, or machine controls.

## Verification status
The instrumentation source, version metadata, and CI configuration were committed. A successful Android emulator run in GitHub Actions has not been confirmed, so these tests are not reported as passing.
