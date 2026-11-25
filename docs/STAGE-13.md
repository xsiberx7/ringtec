# Stage 13 — Extensible shared calculation engine

## Goal
Provide one stable orchestration boundary so future Rieter RING calculation modules can be added without creating parallel engines or silently changing existing formulas.

## Delivered
- Added `src/core/calculation-engine.js` as a facade over the existing shared registry; existing calculation modules and registry APIs remain intact.
- Module registration validates unique input names, supported types and coherent bounds.
- Runtime validates required/optional inputs, finite numbers, declared types, numeric bounds, enums and rejects undeclared inputs.
- Batch registration is atomic: a failed module leaves the registry unchanged.
- Results preserve calculation ID, domain, formula, version, source, assumptions, units and input trace from the existing registry.
- Engine facade and returned results are immutable at the public boundary.
- Added regression tests for input validation, cross-domain rejection, duplicate schema fields and atomic registration.

## Compatibility and limits
This is an additive foundation, not a claim that all existing calculations have already migrated to it. The original registry functions remain available to avoid breaking current callers. New modules should register through this engine facade; migration of existing module registration is a separately tested step. It does not invent machine limits or approve undocumented Rieter settings.

## Required module contract
Every module must supply stable IDs, domain, typed input schema, output unit, formula, semantic version, source, assumptions and a deterministic calculate function. Machine-specific calculations additionally require model/configuration applicability and approved source evidence before being enabled for production use.
