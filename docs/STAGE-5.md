# Stage 5 — reproducible verification and input boundaries

Stage 5 adds Node's built-in test runner coverage for the reusable Mini Skill calculation helpers.

## Verification coverage
- Count conversions (Tex, dTex, Nm, Ne) and invalid-unit rejection
- Twist conversion and coefficient outputs, with convention caveat
- Draft multiplication and invalid inputs
- Cop gross/tare/net aggregate calculations
- Elastane composition at 0%, intermediate and 100%
- Scenario comparison minimum case count

## Running
Use `npm test` with Node.js supporting the built-in `node:test` runner.

## Boundaries
Tests verify implementation consistency, not textile formula authority. Formula conventions and machine-specific factors must be independently validated against authoritative technical references before operational use. This platform remains educational and scenario-based; no live plant, inventory, order or production records are handled.
