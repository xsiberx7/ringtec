# Stage 28 — measured quality indicators

## Added
- Signed yarn count deviation from target tex.
- Signed measured twist deviation from target TPM.
- CV% from an explicitly entered arithmetic mean and standard deviation.
- End-break rate normalized per 1000 active-spindle-hours.
- Turkish measurement calculator screen connected to the canonical engine.

## Formulae
- Count deviation (%) = (measured tex − target tex) / target tex × 100.
- Twist deviation (%) = (measured TPM − target TPM) / target TPM × 100.
- CV (%) = standard deviation / mean × 100.
- Break rate = measured breaks / (active spindles × running hours) × 1000.

## Boundaries
Every quality value comes from user-entered laboratory or manually recorded measurements. The screen does not infer quality from machine settings, create quality records, classify break causes or connect to factory systems. CV mean and standard deviation must refer to the same measurement set and unit. No strength, hairiness, elongation or imperfection prediction is claimed.

## Validation
Tests cover positive/negative signed deviations, CV zero/negative cases, break-rate normalization and invalid counts.
