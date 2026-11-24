import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [workflow, runner, bootstrap, assertions] = await Promise.all([
  readFile(new URL('.github/workflows/texora-postgres-ci.yml', root), 'utf8'),
  readFile(new URL('scripts/test-texora-supabase-migrations.sh', root), 'utf8'),
  readFile(new URL('tests/fixtures/texora-supabase-bootstrap.sql', root), 'utf8'),
  readFile(new URL('tests/fixtures/texora-supabase-assertions.sql', root), 'utf8')
]);

test('PostgreSQL CI watches and executes the current Supabase migration set', () => {
  assert.match(workflow, /supabase\/migrations\/\*\*/);
  assert.match(workflow, /test-texora-supabase-migrations\.sh/);
  assert.match(runner, /\$ROOT\/supabase\/migrations/);
  assert.match(runner, /for migration in "\$MIGRATIONS"\/\*\.sql/);
  assert.match(runner, /-le 2/);
  assert.match(runner, /ON_ERROR_STOP=1/);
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
});
