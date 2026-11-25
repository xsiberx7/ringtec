# Stage 55 — calculation definition integrity

## Change
- Calculation definitions are accepted only as plain records with an explicit allowlist of own properties.
- Definition, input-schema, enum and assumptions accessors are rejected without executing getters.
- Hidden, symbol, unknown and class-instance definition/schema properties are rejected.
- Schema, enum and assumptions arrays are snapshotted from own indexed data properties; sparse arrays and custom array properties are rejected.
- Accepted calculation metadata is copied into immutable registry-owned structures before registration.

## Regression coverage
- Getter-backed definitions and schema arrays are rejected without invoking getters.
- Unknown, hidden and symbol definition properties are rejected.
- Class-instance definitions are rejected.
- Sparse and extended schema/assumptions arrays are rejected.
- Assumption arrays are isolated from caller mutation.
- Existing registry validation, calculation behavior and engine metadata boundaries remain covered by the existing suite.

## Scope and compatibility
- RINGTEX remains limited to Rieter RING ring-yarn and ring-machine engineering.
- No formulas, units, machine constants, model limits or defaults were changed.
- No factory operational records or live integrations were added.

## Verification status
The repository's Node test suite was not executable in this GitHub-only session. The commit includes regression tests; a successful CI or local `npm test` run is still required before treating the stage as fully verified.
