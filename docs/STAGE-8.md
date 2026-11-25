# Stage 8 — Technical-source provenance and scenario comparison

## Delivered
- Added a source-record validation module requiring title, publisher, HTTPS URL, access date and the formula/claim supported.
- Added constrained review states: UNREVIEWED, IN_REVIEW, VERIFIED and REJECTED.
- Kept the source registry empty until real documents are reviewed; no citations or standards are fabricated.
- Added regression tests for provenance fields, URL/date validation and status counts.
- Added a two-case ring-production scenario comparison panel with identical parameter sets, independent inputs and a clear theoretical-only disclaimer.

## Verification and limitations
The registry is a validation foundation, not a claim that any textile formula has been externally verified. A source can be marked VERIFIED only after a human reviewer checks that the exact document supports the exact formula or claim. The scenario comparison uses the existing theoretical ring-production model and inherits its assumptions and exclusions.

Run `npm test` with a supported Node.js version. Browser smoke testing remains required.

## Scope
No live factory, inventory, order, production, quality or maintenance records are collected or managed.
