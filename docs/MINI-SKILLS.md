# RINGTEX ring-machine calculation modules

The repository remains `TEXORA-AI`; the product scope is exclusively RINGTEX: ring yarn and ring-spinning machine engineering.

## Principles
- Every module is a thin domain layer over the same calculation engine and registry.
- Inputs have explicit units, allowed ranges and validation rules.
- Every result exposes its formula, assumptions, source reference and calculation trace.
- OCR/PDF extraction creates candidate technical values with confidence and provenance; user confirmation is mandatory.
- This is a technical calculation and simulation platform, not live factory management.

## Active module catalog
1. Yarn count: Ne, Nm, tex, dtex.
2. Ring twist: TPM, TPI and sourced twist coefficients.
3. Ring drafting: total draft and machine-zone draft calculations.
4. Rieter ring machine: spindle configuration, spindle speed, delivery speed and theoretical production.
5. Ring cop/package: gross weight, cardboard tube tare, net yarn weight and total net mass.
6. Ring machine scenarios: compare validated Rieter ring-machine configurations.
7. Rieter technical references: reviewed machine parameters and source traceability.

## Removed from scope
Elastane composition, blend recipes, generic product scenarios, generic KH placeholder, non-ring spinning technologies, weaving, knitting, dyeing/finishing and operational ERP-like workflows.

## Ring cop / bobbin weight convention
- Gross bobbin weight includes yarn and its cardboard tube.
- Tare is the empty cardboard tube only.
- Net yarn per bobbin = gross bobbin weight − cardboard tube tare.
- Aggregate net yarn kg = net yarn per bobbin (g) × integer bobbin count ÷ 1000.
