import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [workflow, runner, bootstrap, assertions, formulaSourceMigration] = await Promise.all([
  readFile(new URL('.github/workflows/texora-postgres-ci.yml', root), 'utf8'),
  readFile(new URL('scripts/test-texora-supabase-migrations.sh', root), 'utf8'),
  readFile(new URL('tests/fixtures/texora-supabase-bootstrap.sql', root), 'utf8'),
  readFile(new URL('tests/fixtures/texora-supabase-assertions.sql', root), 'utf8'),
  readFile(new URL('supabase/migrations/20261124000800_texora_formula_source_integrity.sql', root), 'utf8')
]);

test('PostgreSQL CI watches and executes the current Supabase migration set', () => {
  assert.match(workflow, /supabase\/migrations\/\*\*/);
  assert.match(workflow, /test-texora-supabase-migrations\.sh/);
  assert.match(runner, /\$ROOT\/supabase\/migrations/);
  assert.match(runner, /for migration in "\$MIGRATIONS"\/\*\.sql/);
  assert.match(runner, /for pass in 1 2/);
  assert.match(runner, /migration_count=.*\$\(\(migration_count \+ 1\)\)/);
  assert.match(runner, /ON_ERROR_STOP=1/);
  assert.match(runner, /LC_ALL=C/);
});

test('disposable Supabase compatibility fixture defines auth and realtime dependencies', () => {
  for (const marker of [
    'create schema if not exists auth',
    'create table if not exists auth.users',
    'function auth.uid()',
    'function auth.jwt()',
    'create schema if not exists realtime',
    'create table if not exists realtime.messages',
    'function realtime.topic()',
    'function realtime.send(',
    "rolname = 'authenticated'",
    "rolname = 'service_role'"
  ]) assert.ok(bootstrap.includes(marker), 'bootstrap must include ' + marker);
});

test('PostgreSQL assertions verify TEXORA RLS and least-privilege RPC grants', () => {
  assert.match(assertions, /relrowsecurity/);
  assert.match(assertions, /has_table_privilege/);
  assert.match(assertions, /has_function_privilege/);
  assert.match(assertions, /service_role/);
  assert.match(assertions, /texora_catalog_query_contract/);
  assert.match(assertions, /texora_quality_report_list/);
  assert.match(assertions, /texora_quality_report_detail/);
});

test('formula source migration uses valid singular PostgreSQL COMMENT ON TABLE statements', () => {
  assert.doesNotMatch(formulaSourceMigration, /comment\s+on\s+tables\b/i);
  assert.equal((formulaSourceMigration.match(/comment\s+on\s+table\b/gi) || []).length, 2);
});
