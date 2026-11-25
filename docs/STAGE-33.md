# Stage 33 — cop target mass planner

## Added
- Required whole-cop count for a target net yarn mass.
- Planned total net yarn mass from a whole-cop count.
- Turkish UI that reuses the existing gross-cop-minus-cardboard-tare calculation.

## Formulae
- Net cop mass (g) = gross cop mass (g) − empty tube tare (g).
- Required cop count = ceil(target net kg × 1000 / net cop mass g).
- Planned net mass (kg) = required cop count × net cop mass g / 1000.

## Assumptions and limits
- Every cop is assumed to have the same entered net yarn mass.
- The count is rounded upward to ensure the target is met; the UI shows the resulting surplus.
- Gross mass must exceed tube tare; all mass and target values are user-entered.
- No production duration, process waste, machine output, package build or machine-specific setting is inferred.
- Existing net cop mass and multi-bobbin mass calculations are reused, not duplicated.

## Tests
Covers upward rounding, exact target, planned mass, floating-point-safe surplus comparison, invalid values, canonical engine registration and energy-scope exclusion. Engine inventory increases from 75 to 77 definitions.
