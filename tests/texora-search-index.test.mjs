import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('Stage 591 lexical search index is weighted, indexed and review-gated', async () => {
 const sql=await readFile(new URL('../BURTEKS-AI/backend/database/migrations/004_texora_search_index.sql',import.meta.url),'utf8');
 assert.match(sql,/TSVECTOR GENERATED ALWAYS/);
 assert.match(sql,/setweight\(to_tsvector\('simple'/);
 assert.match(sql,/USING GIN\(search_vector\)/);
 assert.match(sql,/eligible_knowledge_search_documents/);
 assert.match(sql,/c\.review_status = 'REVIEWED'/);
 assert.match(sql,/k\.review_status = 'REVIEWED'/);
 assert.match(sql,/EDUCATIONAL_REFERENCE/);
});
