# Stage 174 — Conical kops fill simulation

- Added a dedicated KOPS-center simulation tab.
- Converts user-entered Ne, Nm, tex and dtex values to tex.
- Integrates the entered acceleration, steady-running and deceleration spindle-speed intervals.
- Derives theoretical yarn delivery from entered twist and excludes doffing time from winding while including it in total cycle time.
- Calculates per-cop yarn length, net mass and volume.
- Solves the radial build of a linearly tapered frustum around the measured tube diameter using an explicitly entered effective package density.
- Reports upper/lower/mean package diameter, radial build, target-diameter fill percentage, cycle duration and aggregate active-spindle yarn mass/length.
- Adds validation and regression tests; updates the offline shell cache to v20.

**Model boundary:** homogeneous effective package density, constant twist, linear RPM ramps and a linearly tapered outer envelope are assumptions. Actual traverse distribution, winding angle, yarn compression and local package density require measurement-based calibration. The feature is theoretical only; it does not control a machine or create production records.
