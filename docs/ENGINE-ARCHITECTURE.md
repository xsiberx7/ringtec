# RINGTEX calculation engine architecture — ring + core yarn

## Single-engine rule
All ring-yarn and ring-machine calculations, including elastane/Lycra core-yarn calculations, use one shared calculation engine and registry. Domain modules may define formula functions and input schemas, but must not create independent unit, validation, dependency or result-tracing engines.

## Allowed calculation domains
- Count and conversion: Ne, Nm, tex, dtex.
- Twist: TPM/TPI, twist coefficients with named conventions, spindle-speed/delivery relationships.
- Drafting: total draft, zone draft, roving-to-yarn draft and machine arrangement calculations when sourced.
- Ring machine geometry and kinematics: spindle count, spindle rpm, delivery speed, twist, ring/traveller surface speed and package build parameters when model-specific references exist.
- Production: theoretical kg/h, efficiency-adjusted scenarios, shift/day totals, cop count/mass and production conversions.
- Core yarn (Lycra/elastane): sheath/core final tex, component mass share, elastane draft ratio, feed speed, undrafted-to-final linear density, component kg/h and total core-yarn production.
- Energy and capacity scenarios: kW, kWh/kg, utilization and scenario comparisons with explicit assumptions.
- Rieter technical reference ingestion: manuals, parameter tables and machine options; extracted values remain untrusted candidates until reviewed and confirmed.

## Core-yarn calculation conventions
- Draft ratio = delivery speed / elastane feed speed. The ratio must be greater than 1 in the current helper contract.
- Final elastane tex = undrafted elastane tex / draft ratio.
- Final core-yarn tex = sheath tex + final elastane tex.
- Elastane mass share = final elastane tex / total core-yarn tex × 100.
- Component consumption is calculated from final component tex, yarn delivery length, spindle count and an explicitly entered efficiency scenario.
- No default Lycra draft, filament fineness, speed, tension or machine setting is assumed. These require the exact machine/attachment documentation and approved process data.

## Excluded domains
Weaving, knitting, dyeing/finishing, open-end/rotor, air-jet, unrelated product calculations, inventory/order/quality/maintenance workflows and live factory integrations.

## Required calculation contract
Each registered calculation declares a stable id, ring-spinning domain, input schema, output unit, formula/convention, assumptions, source reference and tests. The shared engine validates inputs and returns a trace with formula/version metadata.

## Correctness gates
- Never invent Rieter machine parameters or Lycra settings.
- Distinguish theoretical output from efficiency-adjusted scenario output and measured production.
- Require source review for OCR/PDF-extracted values.
- Display units and draft convention at every Lycra calculation.
- Reverse solving and optimization may use only validated formulas and explicit machine constraints.
