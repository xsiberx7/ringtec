# Stage 82 — Calculation module dependency integrity

## Scope
Add explicit module-level dependency declarations and validate their graph before registration.

## Checks
- Dependencies must name existing modules.
- Duplicate and self-dependencies are rejected.
- Cycles report the cycle path.
- Dependencies must appear before dependent modules; registration order is not silently changed.
- Dependency arrays use safe own data descriptors and reject accessor-backed, sparse or decorated entries.
- Modules without dependencies preserve current behavior.

## Boundaries
No formula dependency is inferred. No calculation, unit, machine assumption or existing module order is changed.

## CI verification
- GitHub Actions run `45764011325`: 230 tests passed, 0 failed, 0 skipped.
