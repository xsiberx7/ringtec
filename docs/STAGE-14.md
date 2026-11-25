# Stage 14 — Calculation definition integrity

## Goal
Prevent registered calculation schemas from being altered after validation, including nested enum arrays and metadata exposed by engine accessors.

## Delivered
- Clone and freeze every registered input specification rather than freezing only the containing array.
- Clone and freeze enum values so caller-owned arrays cannot mutate an approved schema after registration.
- Keep the existing registry API and calculation behavior unchanged.
- Add regression tests for mutation through original definitions, engine.get() and metadata references.
- Audit current repository references: no internal call sites import the legacy graph helper or calculation convenience file; retain them for compatibility rather than deleting public exports without a migration.

## Compatibility
This is a defensive registry change. Formula implementations and existing calculation IDs, inputs, units and outputs remain unchanged. The hardened engine remains the single registration/execution boundary for new modules; existing helpers are migrated incrementally with regression comparisons.

## Next migration gate
Before migrating a calculation family, define its typed inputs, source/assumptions and numeric output contract, then compare engine outputs with the existing helper tests. Do not migrate model-specific settings without verified Rieter RING source evidence.
