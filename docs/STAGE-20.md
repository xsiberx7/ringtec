# Stage 20 — Roving bobbin length, depletion and machine consumption

## Goal
Calculate when a roving bobbin is expected to run out on a Rieter RING machine, using net package mass, roving linear density, spindle rpm and yarn twist. Also calculate aggregate roving consumption for an explicitly entered active spindle count.

## Delivered
- Added net roving package length from gross bobbin mass, empty tube tare and roving tex.
- Added theoretical roving feed speed from spindle rpm, twist TPM and the linear-density draft ratio (roving tex / output yarn tex).
- Added full-bobbin runtime and remaining-runtime calculations.
- Added total machine roving kg/h using explicit installed and active spindle counts; the 1824-spindle case is supported as an input, not a hard-coded machine assumption.
- Registered five typed definitions in the one canonical Rieter RING calculation engine.
- Added helper parity, arithmetic, invalid mass, linear-density and spindle-count regression tests.

## Formula conventions
- Tex means grams per 1000 metres.
- Net roving mass = gross bobbin mass − empty tube tare.
- Roving length (m) = net roving mass (g) × 1000 / roving tex.
- Ring delivery speed (m/min) = spindle rpm / twist (turns/m).
- Total draft = roving tex / output yarn tex.
- Roving feed speed (m/min) = ring delivery speed / total draft.
- Continuous-running bobbin time (min) = remaining roving length / roving feed speed.
- Aggregate roving consumption (kg/h) = roving tex × roving feed speed × active spindle count × 0.00006.

## Assumptions and limitations
- These are generic linear-density and kinematic calculations, not a claim about a particular Rieter model's approved operating range.
- The runtime is a theoretical continuous-running estimate. It excludes machine stops, end breaks, piecing, doffing, waste and uneven bobbin loading.
- Active spindle count is entered explicitly and cannot exceed entered installed spindle count.
- A remaining-net-mass input supports partially used bobbins without guessing their remaining fill.
- No efficiency factor is silently applied; any later measured/efficiency scenario must be explicit and separately identified.
- No energy or power calculations are introduced.

## Verification
The complete Node.js test suite runs in GitHub Actions. Merge is allowed only after the pull request head has a successful test job and GitHub reports the PR as clean/mergeable.
