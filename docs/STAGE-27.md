# Stage 27 — twist coefficient and twist calculator

## Added
- Register the existing metric and English twist-coefficient helper in the canonical engine.
- Add a Turkish twist screen for yarn tex, twist TPM and spindle rpm.
- Show TPI, metric coefficient (αm), English coefficient (αe) and theoretical delivery speed.

## Explicit conventions
- TPI = TPM / 39.3701.
- Ne = 590.5 / tex.
- αm = TPM / sqrt(Nm), where Nm = 1000 / tex.
- αe = TPI / sqrt(Ne).

## Boundaries
The coefficients are convention-dependent calculation outputs, not machine settings, quality guarantees or strength predictions. The UI displays the formula and conversion assumptions. User inputs are required; no default yarn count, twist or spindle speed is embedded.

## Validation
Tests cover helper parity, canonical engine registration, units, formula metadata and invalid inputs.
