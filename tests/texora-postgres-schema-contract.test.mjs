// Stage 598: static schema/query contract checks. Does not substitute for PostgreSQL execution.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../BURTEKS-AI/backend/database/migrations/',import.meta.url);
const [store,search,index]=await Promise.all([
 readFile(new URL('002_texora_knowledge_store.sql',root),'utf8'),
 readFile(new URL('004_texora_search_index.sql',root),'utf8'),
 readFile(new URL('001_educational_knowledge.sql',root),'utf8')
]);
test('Stage 598 migration dependencies and retrieval-view columns are consistent',()=>{
 for(const col of ['id','title','review_status','rights_status','scope']) assert.ok(store.includes(col));
 for(const col of ['chunk_id','content_id','domain_id','language','title','heading_text','search_vector','index_revision']) assert.ok(search.includes(col));
 assert.match(search,/CREATE VIEW IF NOT EXISTS eligible_knowledge_search_documents/);
 for(const col of ['source_id','source_location']) assert.ok(store.includes(col));
 assert.match(index,/CREATE TABLE IF NOT EXISTS knowledge_sources/);
});
test('Stage 598 search vector and view are derived from reviewed, educational content',()=>{
 assert.match(search,/GENERATED ALWAYS AS/);
 assert.match(search,/USING GIN\(search_vector\)/);
 assert.match(search,/c\.review_status = 'REVIEWED'/);
 assert.match(search,/k\.review_status = 'REVIEWED'/);
 assert.match(search,/k\.scope = 'EDUCATIONAL_REFERENCE'/);
});
test('Stage 598 migrations contain source traceability and no live-operation tables',()=>{
 assert.match(store,/knowledge_content_sources/);
 assert.match(store,/REFERENCES knowledge_sources\(id\) ON DELETE RESTRICT/);
 assert.doesNotMatch(store,/CREATE TABLE IF NOT EXISTS (orders|live_inventory|production_control|personnel)/i);
});
