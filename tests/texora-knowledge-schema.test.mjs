import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Stage 589 knowledge schema contains core entities, lifecycle and educational safeguards', async () => {
  const sql = await readFile(new URL('../BURTEKS-AI/backend/database/migrations/002_texora_knowledge_store.sql', import.meta.url), 'utf8');
  for (const table of ['knowledge_contents','knowledge_content_sources','knowledge_chunks','knowledge_relations','knowledge_gaps']) {
    assert.match(sql, new RegExp('CREATE TABLE IF NOT EXISTS '+table));
  }
  for (const field of ['review_status','rights_status','revision','source_location','heading_path','index_version']) assert.ok(sql.includes(field));
  assert.match(sql, /scope = 'EDUCATIONAL_REFERENCE'/);
  assert.match(sql, /ON DELETE RESTRICT/);
  assert.match(sql, /CHECK \(from_content_id <> to_content_id\)/);
  assert.ok(!/CREATE TABLE IF NOT EXISTS (live_inventory|orders|production_control|personnel)/i.test(sql));
});
