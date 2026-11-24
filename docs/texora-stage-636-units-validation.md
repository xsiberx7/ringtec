# Stage 636 — Unit and value validation

This foundation describes units and declared validation rules for educational calculations.

## Safety and correctness
- Units carry dimension metadata to prevent dimensionally invalid calculations.
- Canonical conversion factor/offset are optional; app logic must explicitly validate supported conversion paths.
- Affine conversions (for example temperature) must be handled separately from simple scaling.
- Rules can declare bounds and/or tolerances and are versioned.
- No conversion result or validation verdict is calculated by this migration alone.
- These are educational/theoretical checks; no live factory operations, control or telemetry.
- RLS enabled and direct anon/authenticated access revoked pending trusted API.
