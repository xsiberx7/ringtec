# Stage 635 — Context and comparability

Technical claims can be compared only with explicit context. This stage introduces context descriptors and a human-authored assessment record.

## Comparability states
- comparable: context supports direct comparison.
- conditional: comparison is possible only under stated conditions.
- not_comparable: meaningful comparison is blocked by context differences.
- undetermined: evidence/context is insufficient.

## Context dimensions
Context descriptors may include process, machine class, material, environment, measurement method, unit, operating range, and source conditions. Values are descriptive educational metadata, not live operational inputs.

## Safeguards
- No automated comparability judgement.
- No automatic unit conversion or ranking.
- Rationale required for assessments.
- Direct table access revoked from anon/authenticated; a trusted server-side API and role checks must be added before runtime use.
- Migration has not been applied to a live database.
