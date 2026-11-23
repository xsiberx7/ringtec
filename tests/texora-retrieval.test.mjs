import test from 'node:test';
import assert from 'node:assert/strict';
import {retrieveTextileEvidence} from '../src/core/texora-retrieval.js';
const good={scope:'EDUCATIONAL_REFERENCE',content_review_status:'REVIEWED',chunk_review_status:'REVIEWED',rights_status:'APPROVED',content_id:'c1',chunk_id:'ch1',title:'Cotton yarn count',heading:'Yarn',domain:'yarn',chunk_text:'Cotton yarn count is measured by established systems.',source:{title:'Textile handbook',locator:'chapter 2',source_id:'s1'}};
test('Stage 593 retrieves reviewed, rights-approved evidence with traceable source',()=>{
 const r=retrieveTextileEvidence('cotton yarn count',[good]);
 assert.equal(r.abstain,false);assert.equal(r.evidence.length,1);
 assert.equal(r.evidence[0].source.locator,'chapter 2');
 assert.ok(r.evidence[0].matched_terms.includes('cotton'));
});
test('Stage 593 excludes unrevised, unapproved or operational content',()=>{
 const r=retrieveTextileEvidence('cotton yarn count',[good,{...good,chunk_id:'bad',rights_status:'UNKNOWN'},{...good,chunk_id:'bad2',scope:'LIVE_OPERATION'}]);
 assert.equal(r.evidence.length,1);
});
test('Stage 593 abstains when evidence is missing or query empty',()=>{
 assert.equal(retrieveTextileEvidence('unknown',[ ]).abstain,true);
 assert.equal(retrieveTextileEvidence('',[good]).abstain,true);
});
test('Stage 593 supports bounded limits and score threshold',()=>{
 assert.equal(retrieveTextileEvidence('cotton',[good],{limit:99}).evidence.length,1);
 assert.equal(retrieveTextileEvidence('cotton',[good],{minScore:99}).abstain,true);
});
test('Stage 599 preserves source publisher, edition, date and URL',()=>{
 const source={...good.source,publisher:'Publisher',version:'3rd edition',published_at:'2024-01-01',url:'https://example.org/book'};
 const result=retrieveTextileEvidence('cotton',{length:0},{}); // invalid corpus is handled as abstention
 assert.equal(result.abstain,true);
 const r=retrieveTextileEvidence('cotton',[{...good,source}]);
 assert.deepEqual(r.evidence[0].source,{title:'Textile handbook',locator:'chapter 2',source_id:'s1',publisher:'Publisher',version:'3rd edition',published_at:'2024-01-01',url:'https://example.org/book'});
});
