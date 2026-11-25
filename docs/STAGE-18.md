# Stage 18 — energy calculations removed

## Scope decision
RINGTEX does not include electrical energy, power consumption, kWh, kWh/kg, shift-energy or motor-load calculations. These are outside the product's yarn-engineering calculation scope.

## Code changes
- Removed the specific-energy helper from core-yarn calculations.
- Removed shift-energy helper from reverse calculations.
- Removed both definitions from the canonical calculation registry.
- Removed energy-only test cases and imports.
- Updated the calculation catalog, roadmap and historical stage notes.

## Preserved
- Theoretical and efficiency-adjusted yarn production.
- Roving and core-yarn component consumption.
- Production duration, target mass, cop count and production-capacity scenarios.
- Ring/traveller kinematics, twist, draft, count and elastane calculations.

## Regression expectation
The canonical Rieter RING engine now registers 27 definitions across roving, core-yarn and reverse-production families. Electrical energy metrics are not registered.
