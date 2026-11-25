# Stage 34 — compare cop net weights against a common target

## Added
- One scalar canonical calculation for the A-minus-B difference in required whole-cop counts for a shared target net mass.
- A/B comparison section on the existing cop target screen.
- Each scenario accepts its own gross cop mass and empty cardboard tube tare; net masses are calculated using the existing canonical definition.
- Both scenarios show net cop grams, required whole-cop count, planned net kilograms and rounding surplus.

## Formula
- Net cop mass (g) = gross cop mass (g) − empty tube tare (g).
- Required count for each scenario = ceil(target net kg × 1000 / scenario net cop grams).
- Count difference (A − B) = required count A − required count B.

A positive difference means scenario A needs more cops; a negative difference means scenario B needs more.

## Assumptions and limits
- All values are user-entered. Each scenario assumes a uniform net yarn mass per cop.
- This compares material quantity only; it is not production, stock, order or cop-tracking functionality.
- No machine-specific values, package geometry, production time, waste, humidity or energy calculations are inferred.
- Existing canonical mass/count definitions are reused; no parallel calculation engine is introduced.

## Tests
Covers positive, negative and zero A/B count differences, canonical registration, inventory count and the existing mass/target validations. A/B comparison arithmetic is checked independently against the rounded whole-cop counts. Canonical engine inventory increases from 77 to 78.
