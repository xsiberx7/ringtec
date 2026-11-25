# Stage 30 — measured ring cop geometry

## Added
- Annular-cylinder envelope volume from user-entered outer diameter, core diameter and usable package width.
- Estimated package capacity using an explicitly user-entered apparent packed-yarn bulk density.
- Measured-mass fill percentage using net yarn mass and the estimated capacity.
- Turkish UI connected to the canonical Rieter RING calculation engine.

## Formulae and units
- Envelope volume: V = π/4 × (D² − d²) × W; D, d and W are entered in mm and converted to m³.
- Estimated capacity (kg) = envelope volume (m³) × entered apparent bulk density (kg/m³).
- Estimated fill (%) = measured net yarn mass (kg) / estimated capacity (kg) × 100.

## Assumptions and limits
- The geometry is an ideal right circular annular cylinder with constant usable width.
- Apparent packed-yarn bulk density is a user measurement/input, not a universal material density or Rieter constant.
- Fill values above 100% are preserved and displayed as a prompt to review measurements/assumptions; they are not silently clamped.
- No package build, winding angle, traverse, layer structure, winding length, yarn tension, machine setting or Rieter-specific winding relation is inferred.
- Catalog items for package build, winding length and package diameter relationships remain source-gated.

## Validation
Tests cover geometry, unit conversion, explicit density use, over-100% fill handling, invalid dimensions, canonical engine registration and energy-scope exclusion.
