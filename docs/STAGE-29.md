# Stage 29 — ring geometry and spindle kinematics

## Added
- Ring circumference from user-entered nominal ring diameter.
- Spindle rotational frequency (Hz) from entered RPM.
- Spindle angular velocity (rad/s).
- Ideal reference peripheral speed at the entered ring diameter.
- Turkish UI connected to the canonical Rieter RING calculation engine.

## Formulae
- C = π × D, with D converted from mm to m.
- f = RPM / 60.
- ω = 2πf.
- v_ref = C × f.

## Interpretation limits
The reference peripheral speed is a geometric kinematic reference calculated using the spindle RPM at the entered ring diameter. It is not measured traveller speed. Traveller lag/slip, balloon forces, friction, wear and real operating behaviour cannot be inferred from these two inputs. No Rieter-specific speed limit or machine setting is generated.

## Validation
Tests cover circumference, RPM-to-Hz, angular velocity, reference peripheral speed, invalid inputs and canonical-engine registration.
