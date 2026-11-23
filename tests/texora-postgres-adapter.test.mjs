import test from 'node:test';
import assert from 'node:assert/strict';
import {createPostgresEvidenceAdapter,TEXORA_EVIDENCE_SQL} from '../src/core/texora-postgres-adapter.js';
test('Stage 596 adapter passes bounded parameters and maps source metadata',async()=>{
 let params=null;const load=createPostgresEvidenceAdapter({query:async(sql,p)=>{assert.equal(sql,TEXORA_EVIDENCE_SQL);params=p;return [{content_id:1,chunk_id:2,title:'Cotton',chunk_text:'cotton info',content_review_status:'REVIEWED',chunk_review_status:'REVIEWED',rights_status:'APPROVED',domain:'fiber',source_title:'Book',source_locator:'page 2'}]}});
 const rows=await load({query:'cotton',domain:'fiber',language:'tr'});
 assert.equal(params[0],'fiber');assert.equal(params[3],50);assert.equal(rows[0].source.locator,'page 2');
});
test('Stage 596 adapter excludes invalid inputs and incomplete rows',async()=>{
 let called=0;const load=createPostgresEvidenceAdapter({query:async()=>{called++;return [{chunk_text:'missing source'}]}});
 assert.deepEqual(await load({query:'',domain:'fiber',language:'tr'}),[]);
 assert.deepEqual(await load({query:'test',domain:'fiber',language:'xx'}),[]);
 assert.deepEqual(await load({query:'test',domain:'fiber',language:'tr'}),[]);
 assert.equal(called,1);
});
test('Stage 596 rejects missing database adapter',()=>assert.throws(()=>createPostgresEvidenceAdapter(),/query function required/));
