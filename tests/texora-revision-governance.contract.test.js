import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('Stage 634 proposal schema and snapshot trigger are constrained',async()=>{
 const sql=await readFile(new URL('../supabase/migrations/20261124000400_texora_revision_governance.sql',import.meta.url),'utf8');
 assert.match(sql,/create table if not exists public\.texora_claim_revision_proposals/);
 assert.match(sql,/alter table public\.texora_claim_revision_proposals enable row level security/);
 assert.match(sql,/revoke all on public\.texora_claim_revision_proposals from anon, authenticated/);
 assert.match(sql,/Automatic prior-version snapshot/);
 assert.match(sql,/new\.version := old\.version \+ 1/);
 assert.match(sql,/pending.*accepted.*rejected.*withdrawn/);
 assert.doesNotMatch(sql,/service_role|sb_secret_/i);
});
