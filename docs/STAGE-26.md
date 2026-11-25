# Stage 26 — drafting and roller kinematics

## Added
- Linear-density total draft: input tex / output tex.
- Reverse input linear density for a user-entered target draft.
- Roller circumferential speed from entered diameter and rpm.
- Roller-speed draft from front/back surface speeds.
- Numerical comparison of linear-density draft and roller-speed draft.
- Turkish UI screen connected to the canonical Rieter RING engine.

## Formulae
- Draft = input tex / output tex.
- Required input tex = output tex × target draft.
- Roller surface speed (m/min) = π × diameter (mm) × rpm / 1000.
- Roller draft = front roller surface speed / back roller surface speed.
- Difference (%) = (roller draft − linear-density draft) / linear-density draft × 100.

## Boundaries
All roller diameters and rpm values are explicitly entered by the user. No Rieter machine-specific roller dimensions, speeds, draft distribution, break-draft values, apron settings or operating limits are guessed. Surface-speed calculations are ideal kinematics and do not model slip, apron effects, deformation or eccentricity. A difference between two calculated draft values is not a fault diagnosis or a setting recommendation.

## Validation
Automated tests cover formula outputs, reverse calculation, invalid draft direction, invalid dimensions, canonical engine registration and rejection of undeclared inputs.
