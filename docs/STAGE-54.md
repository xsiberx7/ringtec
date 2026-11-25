# Stage 54 — validated engine inspection boundary

## Change
- The canonical engine's `get(id)` inspection method now returns a frozen metadata-only view.
- The raw `calculate` callback is no longer exposed by the engine inspection API.
- Calculation execution continues through `engine.run`, preserving registry-side input validation and immutable input snapshots.
- Inventory results remain detached arrays; mutating a returned list cannot change the canonical registry.

## Regression coverage
- Metadata inspection does not expose an own `calculate` property.
- The canonical inventory does not expose calculation executors.
- Validated execution still returns the expected deterministic value.
- Unknown metadata lookups return `null`.
- Mutating a returned inventory array cannot inject or remove registered calculations.

## Scope and compatibility
- RINGTEX remains limited to Rieter RING ring-yarn and ring-machine engineering.
- No formulas, units, machine constants, model limits or defaults were changed.
- No non-ring textile modules, operational factory records or live integrations were added.

## Verification status
The regression tests have been committed. A local Node test run was not available in this GitHub-only execution session; the repository's `npm test` command remains the required CI verification.
