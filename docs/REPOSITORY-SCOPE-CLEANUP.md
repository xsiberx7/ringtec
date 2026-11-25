# RINGTEX repository scope

This repository is exclusively for Rieter ring-yarn and ring-spinning machine engineering, including Lycra/elastane core-yarn production on supported ring-machine configurations.

## Removed / excluded
- Generic product calculation module.
- Unrelated product scenarios and generic KH placeholders.
- Weaving, knitting, dyeing/finishing and non-ring spinning technologies.
- ERP-like inventory/order/quality/maintenance workflows and live factory integrations.

## Retained and included
- Shared validators, numeric result guards, unit conversion and calculation graph primitives.
- Ring-yarn count, twist, draft, production and cop/package calculations.
- Lycra/core-yarn component, draft, feed-speed and consumption calculations where the actual machine attachment and draft convention are known.
- Common calculation registry, with an explicit ring-spinning domain gate.

## Repository hygiene rule
New files must map to an approved RINGTEX ring-machine calculation in `docs/ENGINE-ARCHITECTURE.md`. Elastane support is limited to ring-machine core yarn; it does not reopen generic blend formulation or unrelated textile domains.
