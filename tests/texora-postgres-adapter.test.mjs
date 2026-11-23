import test from 'node:test';
import assert from 'node:assert/strict';
import {createPostgresEvidenceAdapter,TEXORA_EVIDENCE_SQL} from '../src/core/texora-postgres-adapter.js';
test('Stage 597 uses the actual view columns, source joins and indexed full-text query',async()=>{
 assert.match(TEXORA_EVIDENCE_SQL,/d\.search_vector @@ plainto_tsquery/);
 assert.match(TEXORA_EVIDENCE_SQL,/knowledge_content_sources/);
 assert.match(TEXORA_EVIDENCE_SQL,/knowledge_sources/);
 assert.doesNotMatch(TEXORA_EVIDENCE_SQL,/source_title.*eligible_knowledge_search_documents/);
 let params;const load=createPostgresEvidenceAdapter({query:async(sql,p)=>{assert.equal(sql,TEXORA_EVIDENCE_SQL);params=p;return [{content_id:1,chunk_id:2,title:'Cotton',heading_text:'Basics',domain_id:'fiber',chunk_text:'cotton',source_title:'Book',source_locator:'page 2',source_id:9}]}});
 const rows=await load({query:'cotton',domain:'fiber',language:'tr'});
 assert.deepEqual(params,['fiber','tr','cotton',50]);assert.equal(rows[0].source.locator,'page 2');assert.equal(rows[0].heading,'Basics');
});
test('Stage 597 bounds and rejects invalid inputs and incomplete evidence',async()=>{
 let called=0;const load=createPostgresEvidenceAdapter({query:async()=>{called++;return [{chunk_text:'incomplete'}]}});
 assert.deepEqual(await load({query:'',domain:'fiber',language:'tr'}),[]);
 assert.deepEqual(await load({query:'x',domain:'fiber',language:'xx'}),[]);
 assert.deepEqual(await load({query:'x',domain:'fiber',language:'tr'}),[]);assert.equal(called,1);
 assert.deepEqual(await load({query:'x',domain:'fiber',language:'tr',scope:'LIVE'}),[]);
});
test('Stage 597 requires query adapter',()=>assert.throws(()=>createPostgresEvidenceAdapter(),/query function required/));
