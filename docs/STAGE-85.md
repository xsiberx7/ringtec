# Stage 85 — Calculation definition history and compatibility review

Track labels, domains, ordered input schemas and constraints, output units, formula text, version, source, provenance and assumptions in immutable executor-free snapshots.

Compatibility classification:
- `metadata-only`: descriptive, source, provenance, version or assumption changes
- `review-required`: formula text changes
- `potentially-breaking`: input schema, domain or output unit changes

Catalogue IDs must match module ownership. Unsafe accessors and malformed metadata are rejected. Classification is a review signal, not proof of mathematical equivalence or automatic approval.

## CI verification
- GitHub Actions run `45775397337`: 239 tests passed, 0 failed, 0 skipped.
- The existing lightweight module flattening path remains compatible with minimal ID-only test definitions; full metadata validation is performed by the catalogue snapshot API.
