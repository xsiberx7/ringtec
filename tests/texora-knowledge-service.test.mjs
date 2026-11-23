import test from 'node:test';
import assert from 'node:assert/strict';
import {createTexoraKnowledgeService} from '../src/core/texora-knowledge-service.js';
const evidence={scope:'EDUCATIONAL_REFERENCE',content_review_status:'REVIEWED',chunk_review_status:'REVIEWED',rights_status:'APPROVED',content_id:'c',chunk_id:'ch',title:'Cotton yarn count',chunk_text:'Cotton count system',source:{title:'Reference',locator:'p. 1'}};
test('Stage 595 service returns evidence without generating answers',async()=>{
 const service=createTexoraKnowledgeService({loadEvidence:async args=>{assert.equal(args.scope,'EDUCATIONAL_REFERENCE');return [evidence];}});
 const r=await service({query:'cotton',domain:'yarn'});
 assert.equal(r.status,200);assert.equal(r.body.abstain,false);assert.equal(r.body.evidence[0].source.locator,'p. 1');
});
test('Stage 595 records gap candidate on abstention through adapter',async()=>{
 let submitted=null;const service=createTexoraKnowledgeService({loadEvidence:async()=>[],submitGapCandidate:async c=>submitted=c});
 const r=await service({query:'unknown',domain:'quality'});
 assert.equal(r.body.abstain,true);assert.equal(submitted.status,'OPEN');assert.ok(r.body.gap_candidate);
});
test('Stage 595 rejects invalid requests and domains',async()=>{
 const service=createTexoraKnowledgeService({loadEvidence:async()=>[]});
 assert.equal((await service({query:''})).status,400);
 assert.equal((await service({query:'x',domain:'LIVE_OPERATION'})).status,400);
});
test('Stage 601 preserves complete source citation metadata end-to-end',async()=>{
 const complete={...evidence,source:{
  title:'Textile reference',locator:'Chapter 4, page 28',source_id:42,
  publisher:'Technical Publisher',version:'Fourth edition',
  published_at:'2025-03-01',url:'https://example.org/textile-reference'
 }};
 let received;
 const service=createTexoraKnowledgeService({loadEvidence:async request=>{
  received=request;return [complete];
 }});
 const result=await service({query:'cotton yarn',domain:'yarn',language:'en'});
 assert.equal(result.status,200);
 assert.deepEqual(received,{query:'cotton yarn',domain:'yarn',language:'en',scope:'EDUCATIONAL_REFERENCE'});
 assert.deepEqual(result.body.evidence[0].source,complete.source);
 assert.equal(result.body.abstain,false);
});
test('Stage 601 does not expose a source-less candidate as reviewed evidence',async()=>{
 const service=createTexoraKnowledgeService({loadEvidence:async()=>[
  {...evidence,chunk_id:'missing-source',source:{title:'',locator:''}}
 ]});
 const result=await service({query:'cotton',domain:'yarn'});
 assert.equal(result.body.abstain,true);
 assert.deepEqual(result.body.evidence,[]);
 assert.ok(result.body.gap_candidate);
});
