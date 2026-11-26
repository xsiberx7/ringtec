# Stage 73 — Atomic batch registration verification

## Scope
Verify the registry batch API is all-or-nothing under failures that occur after an earlier definition has already been accepted.

## Changes
- Test rollback after a later definition fails canonical identifier validation.
- Test rollback after a later definition conflicts with a preexisting identifier.
- Verify existing entries remain available and unchanged.
- Verify successful batch return order and immutable executor-free metadata.

## Boundaries
No formula, unit, machine assumption, provenance rule or operational workflow is changed.
