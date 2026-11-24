# Stage 634 — TEXORA revision governance

- Revision proposals are separate from the published claim and include proposed text/context, rationale and review status.
- A database trigger snapshots the previous claim version before any content/context/status change, incrementing the version and update timestamp.
- Proposals have pending/accepted/rejected/withdrawn states and reviewer attribution fields.
- RLS enabled and direct access revoked for proposals.
- This is schema foundation only: no proposal API, privileged editor UI or approval endpoint is implemented yet.
- Integration tests and live migration application pending.
- Educational technical reference only.
