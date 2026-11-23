import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeTextileQuery,expandTextileQuery,getTextileTermGroups} from '../src/core/texora-search.js';
test('Stage 592 normalizes Turkish/English query variants',()=>{
 assert.equal(normalizeTextileQuery('  RENK   HASLIĞI '),'renk haslığı');
 assert.equal(normalizeTextileQuery('Colour-fastness'),'colour fastness');
});
test('Stage 592 expands cross-language textile terms deterministically',()=>{
 const a=expandTextileQuery('gsm örme kumaş');
 assert.ok(a.groups.includes('FABRIC_WEIGHT'));
 assert.ok(a.groups.includes('KNITTING'));
 assert.ok(a.terms.includes('fabric weight'));
 assert.ok(a.terms.includes('knitting'));
 assert.deepEqual(a,expandTextileQuery('gsm örme kumaş'));
});
test('Stage 592 term catalog has unique keys and bilingual canonical terms',()=>{
 const groups=getTextileTermGroups();
 assert.ok(groups.length>=8);
 assert.equal(new Set(groups.map(g=>g.key)).size,groups.length);
 for(const g of groups) assert.ok(g.tr && g.en);
});
