# Stage 86 — Catalogue release review gate

## Policy
- Metadata-only changes: release-ready without compatibility review
- Formula changes: blocked pending explicit review
- Input schema, domain or output-unit changes: blocked pending explicit review
- Explicit rejection: remains blocked
- Explicit approval: release-ready with an immutable decision receipt

## Integrity
The evaluator independently derives compatibility classification from changed fields and checks aggregate risk. Accessor-backed or inconsistent diff/review objects are rejected.

## Boundary
The decision is evaluated in memory. It does not persist approvals, authenticate reviewer identity or replace engineering verification.

## CI verification
- GitHub Actions run `45775909963`: 242 tests passed, 0 failed, 0 skipped.
- Coverage includes metadata-only readiness, blocking unreviewed formula/input risks, explicit approve/reject decisions, and rejection of forged classifications and accessor-backed review objects.
