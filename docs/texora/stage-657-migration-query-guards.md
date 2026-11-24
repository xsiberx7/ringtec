# Stage 657 — migration and catalog-query guard tests

## Audited scope

Reviewed the complete `supabase/migrations` directory on the Stage 656 branch. It contained 24 SQL files: one initial migration and 23 timestamped migrations. The timestamped files used unique 14-digit prefixes in the inspected tree.

Reviewed the TEXORA migrations covering source reliability, conflict review, context comparison, units, formula input checks, calculation reports, knowledge quality, catalog metadata, source linkage, evidence assessment, report APIs, and catalog query helpers.

## Findings and corrections

1. The Stage 656 migration filename test used an over-escaped digit expression. It has been corrected to an explicit 14-digit numeric prefix expression and now also asserts that the migration directory is not empty.
2. The catalog query contract previously allowed explicit SQL NULL values for limit, offset, or sort to make its `valid` expression NULL rather than a boolean. Stage 657 applies the documented defaults before validation and normalization.
3. Added static regression tests for null-safe query normalization and continued denial of execution to `public`, `anon`, and `authenticated`.

## Security and dependency observations

- The reviewed TEXORA table migrations enable row-level security and revoke direct client-role access; the two quality-report RPC migrations explicitly grant execution to `service_role` after revoking public/client execution.
- The catalog query helper remains revoked from public/client roles. It is a contract helper, not a client-facing endpoint.
- The source-linkage and quality-report foreign-key references in the inspected migration sequence point to relations introduced earlier in that sequence.
- This is a source-level review only. It does not replace PostgreSQL parsing, a clean Supabase migration replay, role-permission integration tests, or a live database security review.

## Verification limits

No local repository checkout or PostgreSQL instance was available through this GitHub-only edit session. The Node tests were added but not executed here. No database was deployed or modified.
