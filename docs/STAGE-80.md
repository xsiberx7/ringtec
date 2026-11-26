# Stage 80 — Calculation module assembly and ownership

## Scope
Make canonical module composition explicit and detect cross-module identifier collisions before registration.

## Checks
- Every module has a unique, stable name.
- Module definition order is preserved.
- Calculation IDs follow the canonical grammar and are unique across all modules.
- Collision errors identify the calculation ID and both module owners.
- The flattened definition list is immutable.
- Final registration continues through the engine's atomic batch boundary.

## Boundaries
No formula, unit, machine assumption or operational workflow is changed.

## CI verification
- GitHub Actions run `45763720576`: 224 tests passed, 0 failed, 0 skipped.
