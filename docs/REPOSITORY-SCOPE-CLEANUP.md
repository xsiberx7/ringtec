# RINGTEX repository scope cleanup

This repository is exclusively for ring yarn and ring-spinning machine engineering.

## Removed
- Generic product calculation module (`src/core/product.js`).
- Elastane/blend composition helper and its tests.
- Generic product-scenario helper; replaced with ring-machine scenario comparison.
- Documentation entries that described non-ring modules or generic KH placeholders; architecture and roadmap now list only ring-spinning scope.

## Retained intentionally
- Shared validators, numeric result guards, unit conversion and calculation graph primitives. These are generic infrastructure, not separate product domains, and are required by ring calculations.
- Ring-yarn count, twist, draft and cop/package calculations.
- The common calculation registry, with an explicit `ring-spinning` domain gate.

## Repository hygiene rule
Do not add weaving, knitting, dyeing/finishing, non-ring spinning systems, blend/elastane recipes, unrelated product calculations, ERP workflows, inventory/orders, quality or maintenance management. New files must map to an approved RINGTEX module in `docs/ENGINE-ARCHITECTURE.md`.

This cleanup deliberately preserves reusable technical infrastructure rather than deleting files merely because their helper names are generic.
