import test from 'node:test';
import assert from 'node:assert/strict';
import {buildKnowledgeGapCandidate} from '../src/core/texora-gap.js';
test('Stage 594 produces reviewable gap candidate only when evidence is absent',()=>{
 assert.equal(buildKnowledgeGapCandidate('fabric pilling',{abstain:false,evidence:[{}]}).created,false);
 const c=buildKnowledgeGapCandidate('fabric pilling',{abstain:true,evidence:[]},{domain:'quality',language:'en'});
 assert.equal(c.created,true);assert.equal(c.status,'OPEN');assert.equal(c.domain,'quality');assert.equal(c.language,'en');
});
test('Stage 594 safely rejects blank query and bounds candidate text',()=>{
 assert.equal(buildKnowledgeGapCandidate(' ',{abstain:true}).created,false);
 const c=buildKnowledgeGapCandidate('x'.repeat(600),{abstain:true});
 assert.equal(c.query.length,500);
});
