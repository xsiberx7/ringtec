# Stage 632 — TEXORA Source Reliability Foundation

- Adds standalone educational claims with context, status and conflict grouping.
- Adds source catalog (standards, textbooks, manufacturers, research, web, experts), citations, publication/access dates.
- Evidence links mark support, contradiction or contextual relevance and may include a bounded excerpt/locator.
- Version history table supports explicit revision snapshots and change notes.
- Claim statuses: unverified, reviewed, verified, withdrawn. Status is metadata; no automatic trust scoring or claim of truth.
- Database tables have RLS enabled and direct anon/authenticated access revoked. A later trusted API/RPC layer must enforce review/editor privileges.
- No operational factory data, production decisions or live business workflows are included.
- Migration is not yet applied to any live Supabase project.
