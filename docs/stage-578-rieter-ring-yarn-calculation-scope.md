# Stage 578 — Rieter Ring Yarn Calculation Scenarios and Product Traceability Scope

## Scope decision
The calculation engine and textile learning/product-traceability scenarios are centered on ring-spun yarn. The reference machine family is ring spinning machinery made by Rieter. This scope is a model for educational calculations and traceable hypothetical product scenarios, not a machine-control or factory-operations integration. A specific Rieter model/version and verified parameter sources must be identified before model-specific constants or limits are added.

## Scenario groups
1. Yarn count and linear-density conversions: Ne, Nm, tex, dtex, denier, unit consistency.
2. Yarn mass and length: theoretical mass/length relationships; package and sample conversions with explicit assumptions.
3. Twist: twist units, conversion and twist-factor relationships; input validation and transparent formula/version display.
4. Ring-yarn production estimates: spindle speed, count, twist and theoretical output relationships; efficiency and downtime represented only as clearly stated scenario assumptions.
5. Fiber blend scenarios: component percentages and mass/length estimates, totals validation and rounding.
6. Drafting and process ratios: ratio calculations and dimensional checks using user-provided educational inputs, not machine setting recommendations.
7. Yarn quality / properties learning scenarios: interpret supplied hypothetical measurements and calculate statistics, ranges or comparisons; never record real production quality data.
8. Product traceability: a simulated yarn-product card with scenario ID, yarn specification, calculation versions, inputs, outputs, assumptions, warnings and provenance. No actual lot, order, inventory, customer or factory records.
9. Package and winding scenario calculations: hypothetical package mass, length, circumference or related geometric conversions where definitions are explicit.
10. Scenario comparisons: compare alternative hypothetical specs or assumptions, preserve versioned calculation outputs and explain differences.

## Rieter-specific treatment
- Do not presume exact Rieter machine model, configuration, component values, speeds, limits, or recommended settings.
- Machine model and configuration may be represented as metadata in educational scenarios.
- Model-specific equations, reference constants, or boundary checks must be supported by verified, appropriately sourced documentation and reviewed before implementation.
- No control commands, remote connectivity, machine interfaces, PLC integration, or live operational monitoring.

## Product scenario traceability schema (concept)
- scenario/product-spec identifier (synthetic, not a production lot ID)
- scenario title and description
- yarn family and specification fields
- reference-machine metadata (manufacturer: Rieter; model: optional, verified only)
- typed inputs with units
- calculation IDs and immutable versions
- result values and units
- formula substitution/explanation
- assumptions, warnings and validation state
- provenance/source-review status
- scenario creation/update history limited to the learning artifact itself

## Proposed extensible registry categories
- count-conversion
- mass-length
- twist
- ring-production-estimate
- blend
- draft-ratio
- yarn-quality-statistics
- package-geometry
- scenario-comparison

## Acceptance criteria
- Ring-yarn scenario scope is explicit and traceable.
- Existing formula APIs and tests remain compatible during migration.
- All formula definitions are typed, unit-aware, versioned and inspectable.
- Invalid values, incompatible units, missing inputs and dependency cycles fail safely.
- Formula execution remains deterministic and sandboxed, with no arbitrary code evaluation.
- Product traceability is synthetic scenario traceability only; no live operational or factory data.
- Rieter-specific assertions are not introduced without verified model/documentation evidence.
