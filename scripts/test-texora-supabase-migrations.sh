#!/usr/bin/env sh
set -eu
: "${DATABASE_URL:?Set DATABASE_URL to a disposable PostgreSQL database}"
command -v psql >/dev/null 2>&1 || { echo "psql is required" >&2; exit 127; }

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
MIGRATIONS="$ROOT/supabase/migrations"
BOOTSTRAP="$ROOT/tests/fixtures/texora-supabase-bootstrap.sql"
ASSERTIONS="$ROOT/tests/fixtures/texora-supabase-assertions.sql"

[ -d "$MIGRATIONS" ] || { echo "Supabase migrations directory not found: $MIGRATIONS" >&2; exit 1; }
[ -s "$BOOTSTRAP" ] || { echo "Supabase test bootstrap is missing" >&2; exit 1; }
[ -s "$ASSERTIONS" ] || { echo "Supabase assertions fixture is missing" >&2; exit 1; }

export LC_ALL=C
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$BOOTSTRAP"

# Replay the complete timestamp-ordered Supabase migration set twice.
# The second pass checks that the current DDL remains safely repeatable.
for pass in 1 2; do
  migration_count=0
  for migration in "$MIGRATIONS"/*.sql; do
    [ -f "$migration" ] || continue
    migration_count=$((migration_count + 1))
    printf 'Migration pass %s: %s\n' "$pass" "$(basename "$migration")"
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$migration"
  done
  [ "$migration_count" -gt 0 ] || { echo "No Supabase SQL migrations found" >&2; exit 1; }
done

psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$ASSERTIONS"
printf '%s\n' "Supabase migration replay and TEXORA security assertions passed."
