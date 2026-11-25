# Stage 16 — Reverse calculations in the canonical engine

## Delivered
- Added typed definitions for all existing reverse-production helpers: target elastane tex, undrafted elastane tex, required delivery speed, whole spindle requirement, production by duration, duration for target mass, whole cop count and shift energy.
- Added the reverse module to the canonical Rieter RING engine alongside roving and core-yarn modules.
- Added regression parity tests comparing engine results with the existing reverse helper functions.
- Preserved helper APIs and explicit mathematical assumptions.

## Boundaries
- Reverse solutions are mathematical results, not machine feasibility approvals.
- Efficiency defaults to 100% only where the existing helper already defines that default; the assumption is explicit.
- Whole spindle and cop counts are rounded upward.
- No undocumented machine maximums or Rieter settings are introduced.

## Engine coverage
The canonical engine now registers 29 definitions across roving, core-yarn and reverse-production calculation families. Skill conversions remain for a later migration stage.
