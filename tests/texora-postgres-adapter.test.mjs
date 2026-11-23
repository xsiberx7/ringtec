import test from 'node:test';
import assert from 'node:assert/strict';
import {createPostgresEvidenceAdapter,TEXORA_EVIDENCE_SQL,normalizeKnowledgeSource} from '../src/core/texora-postgres-adapter.js';
test('Stage 599 selects one stable, fully traceable source per eligible chunk',async()=>{
 assert.match(TEXORA_EVIDENCE_SQL,/JOIN LATERAL/);
 assert.match(TEXORA_EVIDENCE_SQL,/cs\.source_location IS NOT NULL/);
 assert.match(TEXORA_EVIDENCE_SQL,/ORDER BY cs\.accessed_at DESC NULLS LAST,s\.id ASC/);
 assert.match(TEXORA_EVIDENCE_SQL,/s\.usage_scope='EDUCATIONAL_REFERENCE'/);
 assert.match(TEXORA_EVIDENCE_SQL,/d\.search_vector @@ plainto_tsquery/);
 let params;const load=createPostgresEvidenceAdapter({query:async(sql,p)=>{
  assert.equal(sql,TEXORA_EVIDENCE_SQL);params=p;
  return [{content_id:1,chunk_id:2,title:'Cotton',heading_text:'Basics',domain_id:'fiber',chunk_text:'cotton',
   source_title:'Book',source_locator:'page 2',source_id:9,source_publisher:'Publisher',
   source_version:'3rd edition',source_published_at:'2024-01-01',source_url:'https://example.org/book'}];
 }});
 const rows=await load({query:'cotton',domain:'fiber',language:'tr'});
 assert.deepEqual(params,['fiber','tr','cotton',50]);
 assert.equal(rows.length,1);assert.equal(rows[0].source.locator,'page 2');
 assert.equal(rows[0].source.publisher,'Publisher');assert.equal(rows[0].source.version,'3rd edition');
 assert.equal(rows[0].source.url,'https://example.org/book/');
});
test('Stage 599 bounds inputs and rejects incomplete evidence',async()=>{
 let called=0;const load=createPostgresEvidenceAdapter({query:async()=>{called++;return [{chunk_text:'incomplete'}]}});
 assert.deepEqual(await load({query:'',domain:'fiber',language:'tr'}),[]);
 assert.deepEqual(await load({query:'x',domain:'fiber',language:'xx'}),[]);
 assert.deepEqual(await load({query:'x',domain:'fiber',language:'tr'}),[]);assert.equal(called,1);
 assert.deepEqual(await load({query:'x',domain:'fiber',language:'tr',scope:'LIVE'}),[]);
});
test('Stage 599 requires query adapter',()=>assert.throws(()=>createPostgresEvidenceAdapter(),/query function required/));

test('Stage 604 validates source citation identity, date and safe URL',()=>{
 const base={source_title:'  Textile Handbook  ',source_locator:' Chapter 2, page 4 ',
  source_id:'42',source_publisher:' Publisher ',source_version:' 3rd edition ',
  source_published_at:'2024-02-29',source_url:'https://example.org/reference'};
 const normalized=normalizeKnowledgeSource(base);
 assert.deepEqual(normalized,{
  title:'Textile Handbook',locator:'Chapter 2, page 4',source_id:'42',
  publisher:'Publisher',version:'3rd edition',published_at:'2024-02-29',
  url:'https://example.org/reference/'
 });
 for(const invalid of [
  {...base,source_id:'0'},
  {...base,source_published_at:'2023-02-29'},
  {...base,source_published_at:'yesterday'},
  {...base,source_url:'javascript:alert(1)'},
  {...base,source_url:'https://user:pass@example.org/reference'},
  {...base,source_locator:'  '}
 ]) assert.equal(normalizeKnowledgeSource(invalid),null);
});
test('Stage 604 adapter omits rows with invalid citation metadata',async()=>{
 const base={content_id:1,chunk_id:2,title:'Cotton',heading_text:'Basics',
  domain_id:'fiber',chunk_text:'cotton',source_title:'Book',source_locator:'page 2',
  source_id:9,source_publisher:'Publisher',source_version:'1st',
  source_published_at:'2024-01-01',source_url:'https://example.org/book'};
 const load=createPostgresEvidenceAdapter({query:async()=>[
  base,{...base,chunk_id:3,source_url:'file:///etc/passwd'},
  {...base,chunk_id:4,source_published_at:'not-a-date'}
 ]});
 const rows=await load({query:'cotton',domain:'fiber',language:'en'});
 assert.equal(rows.length,1);
 assert.equal(rows[0].chunk_id,2);
});
