// Stage 602: verify the live PostgreSQL smoke runner and fixture remain wired.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [runner,fixture]=await Promise.all([
 readFile(new URL('../scripts/test-texora-postgres.sh',import.meta.url),'utf8'),
 readFile(new URL('./fixtures/texora-postgres-smoke.sql',import.meta.url),'utf8')
]);
test('Stage 602 runner applies migrations in dependency order and stops on errors',()=>{
 assert.match(runner,/set -eu/);
 assert.match(runner,/DATABASE_URL/);
 assert.match(runner,/ON_ERROR_STOP=1/);
 assert.match(runner,/while \[ "\$pass" -le 2 \]/);
 assert.match(runner,/pass=\$\(\(pass \+ 1\)\)/);
 const ordered=['001_educational_knowledge.sql','002_texora_knowledge_store.sql',
  '003_texora_ingestion_pipeline.sql','004_texora_search_index.sql',
  '005_texora_terminology.sql','006_texora_content_revision_history.sql','007_texora_source_revision_history.sql','008_texora_source_revision_impacts.sql'];
 let previous=-1;
 for(const name of ordered) {
  const position=runner.indexOf(name);
  assert.ok(position>previous,'migration order must include '+name);
  previous=position;
 }
 assert.ok(runner.indexOf('texora-postgres-smoke.sql')>previous);
});
test('Stage 602 fixture validates indexed retrieval and complete source traceability',()=>{
 for(const marker of ['BEGIN;','ROLLBACK;','knowledge_sources','knowledge_contents',
  'knowledge_content_sources','knowledge_chunks','knowledge_search_documents',
  'eligible_knowledge_search_documents','plainto_tsquery',
  'Chapter 1, page 1','TEXORA test publisher','CURRENT_DATE + 1','CURRENT_DATE - 1',
  'Future-dated knowledge leaked','Expired knowledge leaked',
  'texora-smoke-revision-2','Knowledge revision history did not preserve the prior snapshot',
  'Old revision remained eligible after publishing the next revision',
  'Content changes require a new knowledge revision',
  'knowledge_content_revision_sources','knowledge_source_revision_history',
  'Content revision did not preserve its exact source edition and locator',
  'Prior source edition was not preserved','Current source edition was not recorded',
  'TEXORA revision history is immutable','Source metadata changes require a new source revision',
  'knowledge_source_revision_impacts','open_knowledge_source_revision_impacts',
  'Source revision impact records did not include current and historical content revisions',
  'SOURCE_REVISION_UPDATED','NOT_APPLICABLE','RAISE EXCEPTION']) {
  assert.ok(fixture.includes(marker),'smoke fixture must include '+marker);
 }
 assert.match(fixture,/s\.usage_scope='EDUCATIONAL_REFERENCE'/);
 assert.match(fixture,/cs\.source_location IS NOT NULL/);
 assert.match(fixture,/UPDATE knowledge_chunks SET review_status='UNREVIEWED'/);
 assert.ok(fixture.includes('UPDATE knowledge_contents') && fixture.includes('revision=2'));
 assert.match(fixture,/knowledge_content_revision_history/);
});
