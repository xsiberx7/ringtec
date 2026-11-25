# Stage 10 — Rieter RING core-yarn and Lycra calculation foundation

**Scope clarification (Stage 11):** RINGTEX supports only Rieter RING ring-spinning machines. Lycra/elastane calculations are limited to compatible Rieter RING core-yarn applications; no other machine manufacturer, machine family or textile process is in scope.

## Scope decision
RINGTEX includes Rieter ring-spinning machines and Lycra/elastane core-spun yarn calculations when the machine is equipped and configured for the relevant core-yarn application. Elastane support is not a general blend-recipe module.

## Implemented in this stage
- Split a known final yarn tex into sheath and elastane contributions by mass share.
- Convert undrafted elastane linear density to its final-yarn contribution using an explicitly defined draft ratio.
- Calculate draft ratio from delivery/feed speeds and calculate elastane feed speed from delivery speed/draft.
- Reconstruct total core-yarn tex and component mass shares.
- Calculate theoretical ring production and an efficiency-adjusted scenario.
- Calculate sheath and elastane component consumption in kg/h.
- Calculate ring twist from spindle rpm/delivery speed and delivery speed from rpm/twist.
- Calculate ring/traveller circumferential speed from rpm and ring diameter.
- Calculate specific energy from entered power and production.

## Calculation catalog to complete
Count conversions; twist and twist coefficient conventions; total and zone draft; spindle rpm; delivery speed; twist; traveller speed; ring diameter and package build; spindle count and machine length; theoretical/actual scenario production; efficiency and downtime scenarios; shift/day totals; cop/package count and mass; raw material/component consumption; Lycra draft/feed speed/core share/core tex/reverse solving; energy and kWh/kg; bounded capacity comparisons; machine configuration and source-verified operating windows.

## Formula conventions
- Lycra draft ratio in the new helper API = delivery speed / elastane feed speed.
- Final elastane tex = undrafted elastane tex / draft ratio.
- Final core-yarn tex = sheath tex + final elastane tex.
- Elastane mass share = final elastane tex / final core-yarn tex × 100.
- Theoretical kg/h = yarn tex × delivery m/min × spindle count × 60 / 1,000,000.
- Component kg/h uses the same output-length relation on each final component tex.
- Traveller circumferential speed = π × ring diameter (m) × spindle rpm / 60.

These are calculation definitions, not machine settings. The attachment's actual draft convention and any machine-specific corrections must be checked against the exact manual before applying them.

## Technical references
- Rieter G 38 ring machine product information describes core-yarn capability and machine options: https://www.rieter.com/products/systems/ring-spinning-machines/ring-spinning-machine-g-38
- Rieter brochure on ring/compact systems for man-made fibres and blends identifies SERVOgrip MMF/Lycra: https://www.rieter.com/fileadmin/user_upload/events-news-success-stories/news/mmf-news-rieter-world/rieter-ras-mmf-brochure-fit-for-synthetic-fibres-and-blends-en.pdf
- Bräcker application recommendations discuss soft core yarns with elastane and ring/traveller considerations: https://www.rieter.com/fileadmin/user_upload/services/documents/expertise/bracker-manuals/bracker-short-staple-manual-97333-en.pdf

## Unresolved machine identity
The label “RKL” has not yet been mapped to a verified Rieter machine model or attachment designation. No RKL-specific limits, draft settings, speed limits or constants are embedded until the exact model/attachment and its technical source are confirmed.

## Validation
The added Node tests check arithmetic consistency and invalid inputs only. They do not certify machine settings or production quality. All technical values require source review.
