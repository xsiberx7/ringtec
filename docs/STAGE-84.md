# Stage 84 — Versioned calculation catalogue comparison

## Scope
Add schema versioning to module inventory snapshots and provide a structural comparison between two snapshots.

## Reported changes
- Added and removed modules
- Added and removed calculation IDs
- Calculation IDs moved between module owners
- Changed explicit dependency declarations

## Integrity
Both snapshots are validated before comparison. Counts must match their contents; module names and calculation IDs must be unique and canonical; dependency references must exist and precede dependents. Accessor-backed fields are rejected without invoking getters. The comparison result is deeply immutable.

## Boundaries
This is a structural inventory diff, not proof of formula equivalence. No formulas, units, machine assumptions or calculation results are changed.

## CI verification
- GitHub Actions run `45764458598`: 235 tests passed, 0 failed, 0 skipped.
- Follow-up regression coverage verifies relative order changes among retained modules.
