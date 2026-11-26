# Stage 70 — Prototype-isolated calculation input snapshots

## Scope
Ensure calculation executors receive only the validated input values and no inherited properties from Object.prototype.

## Changes
- Build validated input snapshots with a null prototype.
- Keep omitted optional properties absent, including names that overlap inherited Object members.
- Treat an explicit own `__proto__` data property as an ordinary input field.
- Preserve the detached immutable result input envelope.

## Verification
- Registry tests cover omitted optional `toString`, `constructor`, and `__proto__` fields.
- Explicit `__proto__` input data remains readable as an ordinary own field.
- Engine facade test confirms the executor receives a null-prototype record.

## Boundaries
No formulas, units, machine assumptions, provenance claims or operational workflows are changed.

## CI verification
- GitHub Actions run `45759767451`: 208 tests passed, 0 failed, 0 skipped.
