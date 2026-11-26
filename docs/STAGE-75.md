# Stage 75 — Canonical input field names

## Scope
Prevent invisible surrounding whitespace from creating distinct or confusing calculation input keys.

## Changes
- Require input field names to be nonblank and already trimmed.
- Reject leading/trailing spaces, tabs and other surrounding whitespace.
- Preserve exact field names; do not normalize or rewrite caller keys.
- Existing RINGTEX fields such as `copCount`, `efficiencyPercent` and `unit` remain unchanged.

## Verification
- Tests reject leading, trailing, combined and tab whitespace.
- Tests confirm valid exact names are retained.
- Invalid definitions are not registered.

## Boundaries
No formulas, units, machine assumptions, provenance claims or operational workflows are changed.

## CI verification
- GitHub Actions run `45760635194`: 218 tests passed, 0 failed, 0 skipped.
