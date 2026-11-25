# Stage 19 — Integrate ring-yarn skill calculations

## Goal
Expose the existing ring-yarn skill helpers through the one canonical Rieter RING calculation engine, without introducing a parallel engine or changing established helper formulas.

## Delivered
- Added typed calculation definitions for yarn count conversion to tex and from tex to Nm, Ne and dtex.
- Added TPM-to-TPI conversion using the existing stated conversion constant.
- Added net cop mass and total net yarn mass calculations using gross bobbin mass and empty cardboard-tube tare.
- Registered all seven definitions in the canonical engine alongside roving, core-yarn and reverse calculations.
- Added helper-parity, input-validation and canonical inventory tests.

## Boundaries
- The Ne conversion constant remains explicitly 590.5; alternate conventions must be separately named and sourced.
- These arithmetic conversions do not establish machine operating limits or Rieter model-specific settings.
- Draft-array multiplication and scenario comparison remain helper-only until the canonical engine has an intentionally designed immutable array-input contract.
- No energy or power calculations are introduced.

## Verification
The CI workflow runs the complete Node.js test suite. Merge is permitted only after the pull request is clean and its required test job succeeds.
