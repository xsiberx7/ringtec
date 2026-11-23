// Stage 600: source-aware PostgreSQL query/schema contract checks.
// Static checks do not substitute for executing migrations against PostgreSQL.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../BURTEKS-AI/backend/database/migrations/',import.meta.url);
const [store,search,sources,adapter,revisions,sourceRevisions,sourceImpacts]=await Promise.all([
 readFile(new URL('002_texora_knowledge_store.sql',root),'utf8'),
 readFile(new URL('004_texora_search_index.sql',root),'utf8'),
 readFile(new URL('001_educational_knowledge.sql',root),'utf8'),
 readFile(new URL('../src/core/texora-postgres-adapter.js',import.meta.url),'utf8'),
 readFile(new URL('006_texora_content_revision_history.sql',root),'utf8'),
 readFile(new URL('007_texora_source_revision_history.sql',root),'utf8'),
 readFile(new URL('008_texora_source_revision_impacts.sql',root),'utf8')
]);
test('Stage 600 migration dependencies and retrieval-view columns are consistent',()=>{
 for(const col of ['id','title','review_status','rights_status','scope']) assert.ok(store.includes(col));
 for(const col of ['chunk_id','content_id','domain_id','language','title','heading_text','search_vector','index_revision']) assert.ok(search.includes(col));
 assert.match(search,/CREATE OR REPLACE VIEW eligible_knowledge_search_documents/);
 assert.doesNotMatch(search,/CREATE VIEW IF NOT EXISTS/);
 for(const col of ['source_id','source_location','accessed_at']) assert.ok(store.includes(col));
 assert.match(sources,/CREATE TABLE IF NOT EXISTS knowledge_sources/);
});
test('Stage 600 search vector and view are derived from reviewed, educational content',()=>{
 assert.match(search,/GENERATED ALWAYS AS/);
 assert.match(search,/USING GIN\(search_vector\)/);
 assert.match(search,/c\.review_status = 'REVIEWED'/);
 assert.match(search,/k\.review_status = 'REVIEWED'/);
 assert.match(search,/k\.scope = 'EDUCATIONAL_REFERENCE'/);
 assert.match(search,/k\.valid_from IS NULL OR k\.valid_from <= CURRENT_DATE/);
 assert.match(search,/k\.valid_to IS NULL OR k\.valid_to >= CURRENT_DATE/);
 assert.match(search,/c\.revision = k\.revision/);
});
test('Stage 600 source-aware SQL uses columns actually declared by knowledge_sources',()=>{
 for(const col of ['id','title','publisher','version','published_at','source_url','usage_scope']) {
  assert.match(sources,new RegExp('\\b'+col+'\\b'));
 }
 for(const col of ['content_id','source_id','source_location','accessed_at']) {
  assert.match(store,new RegExp('\\b'+col+'\\b'));
 }
 for(const col of ['s.id','s.title','s.publisher','s.version','s.published_at','s.source_url','s.usage_scope','cs.source_location','cs.accessed_at']) {
  assert.ok(adapter.includes(col),'adapter must reference schema-backed column '+col);
 }
 assert.match(adapter,/s\.usage_scope='EDUCATIONAL_REFERENCE'/);
 assert.match(adapter,/cs\.source_location IS NOT NULL/);
 assert.match(adapter,/ORDER BY cs\.accessed_at DESC NULLS LAST,s\.id ASC/);
});
test('Stage 600 migrations contain source traceability and no live-operation tables',()=>{
 assert.match(store,/knowledge_content_sources/);
 assert.match(store,/REFERENCES knowledge_sources\(id\) ON DELETE RESTRICT/);
 assert.doesNotMatch(store,/CREATE TABLE IF NOT EXISTS (orders|live_inventory|production_control|personnel)/i);
});

test('Stage 606 retains prior content snapshots and enforces monotonic revisions',()=>{
 assert.match(revisions,/CREATE TABLE IF NOT EXISTS knowledge_content_revision_history/);
 assert.match(revisions,/UNIQUE \(content_id, revision\)/);
 assert.match(revisions,/ON DELETE RESTRICT/);
 assert.match(revisions,/CREATE OR REPLACE FUNCTION texora_capture_knowledge_revision/);
 assert.match(revisions,/Content changes require a new knowledge revision/);
 assert.match(revisions,/Knowledge revision must advance by exactly one/);
 assert.match(revisions,/CREATE TRIGGER trg_texora_capture_knowledge_revision/);
});

test('Stage 607 preserves source editions and binds exact source snapshots to content revisions',()=>{
 assert.match(sourceRevisions,/knowledge_source_revision_history/);
 assert.match(sourceRevisions,/Source metadata changes require a new source revision/);
 assert.match(sourceRevisions,/Source revision must advance by exactly one/);
 assert.match(sourceRevisions,/knowledge_content_revision_sources/);
 assert.match(sourceRevisions,/FOREIGN KEY \(content_id,content_revision\)/);
 assert.match(sourceRevisions,/FOREIGN KEY \(source_id,source_revision\)/);
 assert.match(sourceRevisions,/cs\.source_location,cs\.accessed_at/);
 assert.match(sourceRevisions,/sr\.revision=s\.revision/);
 assert.match(sourceRevisions,/TEXORA revision history is immutable/);
 assert.match(sourceRevisions,/trg_texora_content_revision_history_immutable/);
 assert.match(sourceRevisions,/trg_texora_source_revision_history_immutable/);
 assert.match(sourceRevisions,/trg_texora_content_revision_sources_immutable/);
});

test('Stage 608 source edition changes create a review queue for all affected content revisions',()=>{
 assert.match(sourceImpacts,/knowledge_source_revision_impacts/);
 assert.match(sourceImpacts,/UNIQUE\(source_id,previous_source_revision,current_source_revision,content_id,content_revision\)/);
 assert.match(sourceImpacts,/FROM knowledge_content_revision_sources crs/);
 assert.match(sourceImpacts,/FROM knowledge_content_sources cs/);
 assert.match(sourceImpacts,/review_status IN \('OPEN','REVIEWED','NOT_APPLICABLE'\)/);
 assert.match(sourceImpacts,/CREATE OR REPLACE VIEW open_knowledge_source_revision_impacts/);
 assert.match(sourceImpacts,/NEW\.revision = OLD\.revision \+ 1/);
});
