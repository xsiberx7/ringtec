# Stage 645 — Catalog query contract

Defines a bounded, deterministic validation helper for future educational catalog search requests.

- Query text is limited to 160 characters.
- Page size is bounded to 1–50.
- Offset is bounded to 0–10,000.
- Sort values are relevance, title, or updated.
- The helper normalizes values and returns issue codes; it does not run searches, persist queries, or expose catalog content.
- Access is revoked from public/anon/authenticated. Invocation must be mediated by trusted server code.

This is educational catalog infrastructure only; it is not operational factory data or control.
