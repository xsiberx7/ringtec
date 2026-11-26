# Stage 74 — Engine facade batch input boundary

## Scope
Verify the public engine facade validates the definitions array before any registration is attempted.

## Changes
- Reject accessor-backed array entries without invoking their getters.
- Reject sparse arrays and arrays with non-index own properties.
- Verify invalid batches leave the engine inventory unchanged.
- Verify successful batches return ordered immutable metadata without executors.

## Boundaries
No formulas, units, machine assumptions, provenance claims or operational workflows are changed.
