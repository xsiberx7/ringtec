# Stage 31 — measured quality range indicators

## Added
- Minimum-to-maximum measurement range from user-entered values.
- Mean-relative range percentage using the same measurement series' positive mean.
- Two typed calculations registered in the existing canonical Rieter RING engine.
- Turkish quality screen now displays range and relative range alongside existing measured count/twist deviations, CV% and end-break rate.

## Formulae and units
- Measurement range = maximum − minimum (same unit as entered measurements).
- Relative range (%) = (maximum − minimum) / arithmetic mean × 100.

## Validation and limits
- Minimum must not exceed maximum.
- Mean must be positive and lie between the entered minimum and maximum.
- Minimum, maximum and mean must describe the same measurement series and unit.
- Range is not standard deviation, CV%, Uster statistic or a complete laboratory quality assessment.
- No machine settings, quality records, production records or energy calculations are introduced.

## Tests
Covers zero and positive ranges, invalid ordering, mean bounds, canonical engine registration and energy-scope exclusion. Existing engine inventory assertions are updated from 69 to 71 definitions.
