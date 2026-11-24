import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migrationUrl = new URL(
  '../supabase/migrations/20261124002200_texora_catalog_query_contract.sql',
  import.meta.url
);

test('catalog query contract normalizes null pagination and sort inputs', async () => {
  const sql = await readFile(migrationUrl, 'utf8');

  assert.match(sql, /coalesce\(p_limit,\s*20\) between 1 and 50/i);
  assert.match(sql, /coalesce\(p_offset,\s*0\) between 0 and 10000/i);
  assert.match(sql, /coalesce\(p_sort,\s*'relevance'\) in \('relevance','title','updated'\)/i);
  assert.match(sql, /greatest\(1,least\(coalesce\(p_limit,20\),50\)\)/i);
  assert.match(sql, /greatest\(0,least\(coalesce\(p_offset,0\),10000\)\)/i);
});

test('catalog query contract remains unavailable to public client roles', async () => {
  const sql = await readFile(migrationUrl, 'utf8');
  assert.match(
    sql,
    /revoke all on function public\.texora_catalog_query_contract\(text,integer,integer,text\) from public, anon, authenticated;/i
  );
});
