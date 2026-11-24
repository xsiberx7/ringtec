# Stage 656 — migration and branch integration audit

## Confirmed branch topology

The GitHub compare API reported the Stage 655 branch as 251 commits ahead of `main`, 70 commits ahead of the Stage 638 branch, and 5 commits ahead of its immediate Stage 654 base. These are branch comparison counts, not evidence that the changes are merged or deployed.

The Stage 638–655 sequence is chained through successive draft branches. PRs in this chain must be reviewed and integrated in dependency order; a later branch must not be treated as production-ready merely because it contains earlier branch commits.

## Migration collision fixed

Two duplicate migration version prefixes were found:
- `20261124001200`: catalog query helper and catalog table creation.
- `20261124001300`: catalog result envelope and catalog search indexes.

The table creation migration remains at 01200 and the search-index migration remains at 01300 so their dependency order is preserved. The independent helper migrations were moved to unique later versions:
- `20261124002200_texora_catalog_query_contract.sql`
- `20261124002300_texora_catalog_result_schema.sql`

The original duplicate-version files are removed in this reconciliation branch. SQL function bodies are preserved.

## Regression guard

`tests/migration-version-uniqueness.test.mjs` scans all Supabase migration filenames and fails if a filename lacks a 14-digit version or if any version prefix is duplicated.

## Remaining integration gates

- Review and merge the staged PR chain in order; this audit branch is still a draft.
- Run the full Node test suite.
- Run the PostgreSQL migration smoke test against a disposable supported database.
- Verify role grants, RLS behavior and migration ordering in that database.
- Do not deploy to production until the above checks pass.

No live database was changed by this stage.
