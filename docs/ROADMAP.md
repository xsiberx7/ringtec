# RINGTEX roadmap — Rieter RING only

1. Enforce the exclusive Rieter RING ring-yarn product boundary.
2. Consolidate units, validation, formula execution, registry and result trace into one shared engine.
3. Complete yarn count and ring twist conversions with named conventions.
4. Build versioned Rieter RING model/configuration and source-review data.
5. Complete Rieter RING drafting, spindle, delivery, twist, ring/traveller and package calculations using model-specific sources.
6. Complete theoretical production, explicitly entered efficiency scenarios, shift/day output and cop mass/count.
7. Complete Lycra/elastane core-yarn calculations only for verified Rieter RING core-yarn configurations.
8. Add bounded production-capacity calculations using explicit inputs and verified machine data.
9. Add reviewed Rieter RING technical-reference ingestion (PDF/OCR candidates + human confirmation).
10. Add reverse solving and optimization only for validated formulas and explicit Rieter RING constraints.
11. Complete mobile UI, offline behavior, automated tests and Android packaging.

Release gates: Rieter RING-only scope, formula authority, exact units, explicit Lycra draft convention, source traceability, deterministic tests, no guessed machine constants and no unrelated textile modules.

## Stage 44 — numeric rounding and precision audit
Add regression coverage for the existing result-rounding precision contract, including supported decimal-place boundaries and invalid precision inputs. Guard the rounded output against floating-point overflow so a finite input cannot silently produce a non-finite displayed result. Preserve the existing rounding method and all calculation formulas; do not introduce textile assumptions or machine constants.
