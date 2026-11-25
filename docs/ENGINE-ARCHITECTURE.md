# RINGTEX calculation engine architecture — ring-only

## Single-engine rule
All ring-spinning calculations use one shared calculation engine. Domain modules may define formulas and input schemas, but must not implement independent validation, unit conversion, dependency resolution or result tracing.

## Allowed domain modules
- Yarn count: Ne, Nm, tex and dtex conversion.
- Twist: TPM/TPI and explicitly sourced twist-coefficient conventions.
- Ring drafting: total and zone draft calculations when machine-specific arrangement and source are known.
- Rieter ring machine: spindle count, spindle speed, delivery speed, machine configuration and theoretical production.
- Ring cop/package: gross mass, cardboard tube tare, net yarn mass and count totals.
- Ring-machine scenarios: comparison of explicitly named machine configurations and validated parameter sets.
- Technical reference ingestion: Rieter ring-machine manuals/tables; extracted values remain untrusted candidates until reviewed and confirmed.

## Excluded domains
Elastane and blend recipes, weaving, knitting, dyeing/finishing, open-end/rotor, air-jet, compact as a separate machine family, winding as a standalone process, unrelated product calculations, generic KH placeholders, inventory/order/quality/maintenance workflows and live factory integrations.

## Required calculation contract
Each registered calculation declares a stable id, ring-machine domain, input schema, output unit, formula/convention, assumptions, source reference and tests. The engine checks inputs, converts units, resolves dependencies, evaluates deterministically and returns a trace with formula/version metadata.

## Safety and correctness gates
- Do not invent Rieter machine parameters or formula constants.
- Mark missing source data as unavailable; never silently substitute a generic value.
- Require explicit confirmation for OCR/PDF-extracted technical values.
- Keep theoretical output distinct from actual factory production and efficiency.
- Reverse solving and optimization may use only validated formulas and explicit machine constraints.
