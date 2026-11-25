# Stage 15 — Core-yarn integration into the canonical engine

## Delivered
- Added typed calculation definitions for the existing core-yarn, elastane, ring production, twist, delivery, traveller-speed and specific-energy helpers.
- Added a canonical Rieter RING engine factory that registers the roving and core-yarn modules together through the single shared engine.
- Added regression tests comparing engine results with the existing helper functions.
- Preserved existing helper modules and registry APIs; no parallel calculation engine was introduced.

## Boundaries
- Lycra/elastane calculations remain mathematical core-yarn calculations, not universal machine settings.
- No model-specific speed, draft, ring diameter, traveller or operating limit is inferred.
- Efficiency remains an explicit scenario input.
- All results are numeric outputs with explicit units, formula descriptions, version, source and assumptions.

## Migration status
The canonical engine now exposes the roving and core-yarn calculation families. Skill conversions and reverse production calculations remain on the next migration queue and are not represented as migrated until they have equivalent typed definitions and regression tests.


## Formula trace correction
Traveller-speed formula metadata explicitly converts ring diameter from millimetres to metres (`/1000`) before converting revolutions per minute to seconds. A regression assertion checks that this conversion remains visible in the trace.
