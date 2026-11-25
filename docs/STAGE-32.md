# Stage 32 — cop net mass and yarn length

## Added
- Theoretical yarn length from net yarn mass and tex.
- Theoretical net yarn mass from length and tex.
- Compare two tex values at equal net yarn mass.
- Compare two tex values at equal yarn length.
- Four typed definitions registered in the existing canonical Rieter RING engine.
- Turkish UI with four independent forms.

## Formulae
Tex is grams per 1000 metres:
- Length (m) = net yarn mass (kg) × 1,000,000 / tex.
- Net yarn mass (kg) = length (m) × tex / 1,000,000.

## Assumptions and limits
- Enter net yarn mass only. Subtract cardboard tube tare from gross cop mass before entry.
- Tex must be positive and explicitly entered; convert Ne, Nm or dtex to tex using the existing count conversion before calculation.
- Assumes uniform linear density over the entered yarn length.
- Does not predict winding structure, package build, yarn breaks, waste, moisture variation, actual production or Rieter machine limits.
- No fixed yarn or machine values, no operational records and no energy calculations are introduced.

## Tests
Covers direct and reverse mass/length calculations, equal-mass length comparison, equal-length mass comparison, invalid inputs, canonical engine registration and energy-scope exclusion. Engine inventory increases from 71 to 75 definitions.
