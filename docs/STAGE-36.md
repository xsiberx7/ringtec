# Stage 36 — activate count conversion and production navigation

## Changes
- Added a Turkish iplik numarası dönüşümü screen for Ne, Nm, tex and dtex.
- Reused the canonical engine definitions for conversion to/from tex; no duplicate conversion formula or parallel engine was introduced.
- Connected the existing “Numara dönüşümü” navigation entry to the new screen.
- Connected the existing “Üretim” navigation entry to the existing hedef üretim planlama screen instead of the generic placeholder.
- Added regression tests for conversion directions, decimal-comma input, invalid values and both navigation routes.

## Assumptions and limits
- Ne uses the already-declared 590.5 convention in the canonical engine.
- Conversion does not predict yarn quality, strength or machine settings.
- Existing target production calculations are reused unchanged.
- No energy, power, electricity, non-RING or live factory operation features were added.

## Validation
PR CI and post-merge main CI must pass before Stage 36 is considered complete.