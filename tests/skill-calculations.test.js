import test from 'node:test';
import assert from 'node:assert/strict';
import {toTex,fromTex,twistConversions,twistCoefficient,multiplyDrafts,copWeight,elastaneComposition,compareScenarios} from '../src/core/skill-calculations.js';

test('count conversion supports the declared units',()=>{
 assert.equal(toTex(25,'tex'),25);
 assert.equal(toTex(250,'dtex'),25);
 assert.equal(toTex(40,'nm'),25);
 assert.equal(toTex(23.62,'ne'),25);
 assert.deepEqual(fromTex(25),{tex:25,nm:40,ne:23.62,dtex:250});
});
test('unsupported units and non-positive counts fail safely',()=>{
 assert.throws(()=>toTex(1,'unknown'));
 assert.throws(()=>toTex(0,'tex'));
 assert.throws(()=>fromTex(-2));
});
test('twist conversion is consistent',()=>{
 const x=twistConversions(800);
 assert.ok(Math.abs(x.tpi-800/39.3701)<1e-12);
 assert.throws(()=>twistConversions(0));
});
test('twist coefficient exposes both conventions and note',()=>{
 const x=twistCoefficient(20,800);
 assert.ok(Number.isFinite(x.alphaMetric));
 assert.ok(Number.isFinite(x.alphaEnglish));
 assert.ok(x.conventionNote.length>0);
});
test('draft multiplication rejects empty and invalid inputs',()=>{
 assert.equal(multiplyDrafts([2,3,4]),24);
 assert.throws(()=>multiplyDrafts([]));
 assert.throws(()=>multiplyDrafts([2,0]));
});
test('cop weight separates net cop and aggregate kg',()=>{
 assert.deepEqual(copWeight(1250,80,10),{grossBobbinGrams:1250,cardboardTubeTareGrams:80,netYarnPerBobbinGrams:1170,netCopGrams:1170,totalKg:11.7});
 assert.throws(()=>copWeight(80,80,1));
 assert.throws(()=>copWeight(70,80,1));
 assert.throws(()=>copWeight(1250,-1,1));
 assert.throws(()=>copWeight(1250,80,1.5));
});
test('elastane composition handles boundary percentages',()=>{
 assert.deepEqual(elastaneComposition(100,0),{componentWeight:0,baseWeight:100});
 assert.deepEqual(elastaneComposition(100,25),{componentWeight:25,baseWeight:75});
 assert.deepEqual(elastaneComposition(100,100),{componentWeight:100,baseWeight:0});
 assert.throws(()=>elastaneComposition(100,101));
});
test('scenario comparison requires two cases',()=>{
 assert.deepEqual(compareScenarios([{label:'A'},{label:'B'}]),[{scenario:1,label:'A'},{scenario:2,label:'B'}]);
 assert.throws(()=>compareScenarios([{label:'only'}]));
});
