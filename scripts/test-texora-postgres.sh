#!/usr/bin/env sh
set -eu
: "${DATABASE_URL:?Set DATABASE_URL to a disposable PostgreSQL database}"
command -v psql >/dev/null 2>&1 || { echo "psql is required" >&2; exit 127; }
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
MIGRATIONS="$ROOT/BURTEKS-AI/backend/database/migrations"

# Apply the complete migration set twice to catch non-idempotent DDL.
pass=1
while [ "$pass" -le 2 ]; do
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$MIGRATIONS/001_educational_knowledge.sql"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$MIGRATIONS/002_texora_knowledge_store.sql"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$MIGRATIONS/003_texora_ingestion_pipeline.sql"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$MIGRATIONS/004_texora_search_index.sql"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$MIGRATIONS/005_texora_terminology.sql"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$MIGRATIONS/006_texora_content_revision_history.sql"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$MIGRATIONS/007_texora_source_revision_history.sql"
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$MIGRATIONS/008_texora_source_revision_impacts.sql"
  pass=$((pass + 1))
done

psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$ROOT/tests/fixtures/texora-postgres-smoke.sql"
printf '%s\n' "TEXORA PostgreSQL migration and retrieval smoke tests passed."
