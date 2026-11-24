# Stage 633 — Claim conflict review

- Adds review case records, membership linking claims as competing/related/contextual, and human decisions.
- Decisions are retain, revise, withdraw, needs_more_evidence, or not_comparable and require a rationale.
- Cases are stateful (open/in_review/resolved/dismissed) with reviewer attribution and timestamps.
- The schema deliberately does not auto-rank sources or set claims to verified. Technical comparability requires matching units, conditions, machine/process context and scope, handled by reviewers.
- RLS enabled; direct anon/authenticated access revoked pending trusted review API.
- Educational reference scope only; no factory operational workflows.
- CI and live DB validation pending.
