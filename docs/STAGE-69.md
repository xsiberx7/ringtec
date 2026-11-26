# Stage 69 — Canonical calculation identifier grammar

## Scope
Make calculation identifiers consistent and deterministic across registration, lookup, presence checks and execution.

## Contract
- IDs begin with a lowercase ASCII letter.
- Remaining characters are lowercase ASCII letters or digits.
- Dot and hyphen separators are allowed between non-empty alphanumeric segments.
- No implicit trimming, lowercasing or other normalization occurs.

## Verification
- Reject uppercase, whitespace, control characters, slash, underscore, repeated separators and leading/trailing separators.
- Accept canonical dotted/hyphenated identifiers used by RINGTEX modules.
- Apply the same validator at registration and all public ID lookup/execution boundaries.

## Boundaries
No formulas, units, machine constants, source claims or operational workflows are changed.

## CI verification
- GitHub Actions run `45759618331`: 206 tests passed, 0 failed, 0 skipped.
