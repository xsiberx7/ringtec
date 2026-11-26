# Stage 57 — calculation provenance integrity

## Change
- Added optional structured provenance metadata to calculation definitions.
- Provenance uses an explicit field allowlist: sourceType, reference, revision, accessedAt, notes.
- Provenance values are required to be nonblank strings; accessors, hidden, symbol, unknown, inherited and class-instance metadata are rejected.
- Provenance is snapshotted and immutable when registered.
- Calculation results preserve the provenance metadata for traceability.

## Verification
GitHub Actions run 45752373049 passed: 182 tests passed, 0 failed.
