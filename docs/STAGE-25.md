# Stage 25 — Existing CI workflow repair

- Preserved the existing calculator engine and repository scope.
- Removed npm caching from setup-node because the repository has no npm lockfile; this avoids setup-node cache dependency detection failure.
- No calculation modules or machine-specific guidance added.
- CI results will be checked after the commit; this change itself is not evidence that tests pass.
