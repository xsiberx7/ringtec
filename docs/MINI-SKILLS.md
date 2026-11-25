# TEXORA-AI Mini Skills platform

TEXORA-AI remains the repository and platform identity. RINGTEX is a focused ring-yarn skill within the platform.

## Principles
- Mini Skills are discoverable modules backed by shared calculation services and explicit units.
- The initial catalog is descriptive; UI integration and comprehensive test coverage are future stages.
- OCR values are candidates only: include provenance and confidence, require confirmation and never silently feed unconfirmed values.
- Calculations are technical/educational and scenario-based, not live production/inventory/order management.
- KH remains a placeholder until its definition, units and formula source are confirmed.
- Formula conventions, assumptions, rounding and test vectors must be recorded before release.

## Initial skill catalog
Count conversions; twist conversions and coefficients; draft; cop gross/tare/net/total; elastane composition; theoretical production (formula validation pending); document reader; scenario compare; KH placeholder.
## Cop / bobbin weight convention
- Gross bobbin weight includes the yarn package and its cardboard tube.
- Tare means the empty cardboard tube only; no plastic tube or other carrier tare is modeled.
- Net yarn per bobbin = gross bobbin weight − cardboard tube tare.
- Aggregate net yarn kg = net yarn per bobbin (g) × integer bobbin count ÷ 1000.
