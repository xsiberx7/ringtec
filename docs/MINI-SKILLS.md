# RINGTEX ring-machine calculation modules

The repository remains `TEXORA-AI`; the product scope is RINGTEX: Rieter ring-yarn and ring-machine engineering, including Lycra/elastane core yarn.

## Principles
- Every module is a thin domain layer over the same calculation engine and registry.
- Inputs have explicit units, allowed ranges and validation rules.
- Every result exposes formula, assumptions, source reference and calculation trace.
- OCR/PDF extraction creates candidate technical values with confidence and provenance; confirmation is mandatory.
- This is a technical calculation and simulation platform, not live factory management.

## Calculation catalog
1. Yarn count: Ne, Nm, tex, dtex.
2. Ring twist: TPM, TPI, twist coefficients and spindle/delivery relation.
3. Ring drafting: total draft and machine-zone draft calculations.
4. Rieter ring machine: spindle configuration, spindle speed, delivery speed, ring/traveller kinematics and theoretical production.
5. Ring cop/package: gross weight, cardboard tube tare, net yarn weight and total net mass.
6. Lycra/core yarn: sheath/core tex, elastane share, elastane draft, feed speed, final yarn count and component consumption.
7. Production: theoretical and efficiency-adjusted kg/h, shift/day totals and package quantities.
8. Energy/capacity: kWh/kg and scenario comparisons.
9. Rieter technical references: reviewed machine parameters, options and source traceability.

## Lycra convention
Draft ratio = delivery speed / elastane feed speed. Final elastane tex = undrafted elastane tex / draft ratio. Total core-yarn tex = sheath tex + final elastane tex. These calculations are only valid when the stated draft convention matches the actual attachment and process. No generic setting is supplied as a machine recommendation.

## Excluded domains
Weaving, knitting, dyeing/finishing, non-ring spinning technologies, generic product scenarios, unrelated KH placeholders, inventory/order/quality/maintenance workflows and live factory integrations.

## Ring cop / bobbin weight convention
- Gross bobbin weight includes yarn and its cardboard tube.
- Tare is the empty cardboard tube only.
- Net yarn per bobbin = gross bobbin weight − cardboard tube tare.
- Aggregate net yarn kg = net yarn per bobbin (g) × integer bobbin count ÷ 1000.
