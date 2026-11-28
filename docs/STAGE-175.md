# Stage 175 — Measured kops package-density calibration

- Adds a deterministic helper that calculates effective package density from a complete measured reference cop.
- Inputs: empty tube outside diameter, winding height, lower and upper package diameters, and measured net yarn mass.
- Uses a tapered-frustum envelope and subtracts the cylindrical tube volume.
- Returns the measured package volume, average effective density and explicit sample-specific calibration note.
- Adds a phone UI section and transfers the calculated density into the Stage 174 simulation form.
- Adds validation/regression tests and advances the offline shell cache to v21.

**Boundary:** the calibrated density represents the measured reference package only. Do not automatically generalize it across different yarn counts, twist, winding structures, compression or winding conditions. The feature remains a theoretical calculation, not machine control or a production record.
