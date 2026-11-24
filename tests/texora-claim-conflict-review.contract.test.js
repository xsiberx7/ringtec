import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('Stage 633 conflict-review schema keeps review decisions human mediated and protected', async () => {
 const sql=await readFile(new URL('../supabase/migrations/20261124000300_texora_claim_conflict_review.sql',import.meta.url),'utf8');
 for(const table of ['texora_claim_review_cases','texora_claim_review_members','texora_claim_review_decisions']){
  assert.match(sql,new RegExp('create table if not exists public\\.'+table));
  assert.match(sql,new RegExp('alter table public\\.'+table+' enable row level security'));
 }
 assert.match(sql,/needs_more_evidence/);
 assert.match(sql,/not_comparable/);
 assert.match(sql,/revoke all on public\.texora_claim_review_cases/);
 assert.doesNotMatch(sql,/service_role|sb_secret_/i);
});
