# Stage 72 — Frozen registry inventory snapshots

## Scope
Align the direct registry inventory API with the immutable inventory guarantees of the engine facade.

## Changes
- Freeze the array returned by `listCalculations`.
- Keep each entry as an executor-free frozen metadata projection.
- Preserve detached snapshot semantics across later registrations.

## Verification
- Direct registry tests reject array mutation and metadata mutation.
- A previously returned inventory remains unchanged after a later registration.
- Fresh inventory calls reflect the updated registry count.

## Boundaries
No formulas, units, machine assumptions, provenance claims or operational workflows are changed.

## CI verification
- GitHub Actions run `45760016119`: 211 tests passed, 0 failed, 0 skipped.
