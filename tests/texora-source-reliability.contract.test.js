import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Stage 632 reliability migration records claims, sources, evidence and revisions safely', async () => {
  const sql = await readFile(new URL('../supabase/migrations/20261124000200_texora_source_reliability.sql', import.meta.url), 'utf8');
  for (const table of ['texora_knowledge_claims','texora_knowledge_sources','texora_claim_evidence','texora_claim_history']) {
    assert.match(sql, new RegExp('create table if not exists public\\.' + table));
    assert.match(sql, new RegExp('alter table public\\.' + table + ' enable row level security'));
  }
  assert.match(sql, /unverified.*reviewed.*verified.*withdrawn/);
  assert.match(sql, /supports.*contradicts.*context/);
  assert.match(sql, /revoke all on public\.texora_knowledge_claims, public\.texora_knowledge_sources/);
  assert.doesNotMatch(sql, /service_role|sb_secret_/i);
});
