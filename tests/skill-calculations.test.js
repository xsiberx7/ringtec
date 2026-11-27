import test from 'node:test';
import assert from 'node:assert/strict';
import {toTex,fromTex,twistConversions,twistCoefficient,multiplyDrafts,copWeight,compareRingMachineScenarios} from '../src/core/skill-calculations.js';

test('ring yarn count conversion supports the declared units',()=>{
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
test('ring yarn twist conversion is consistent',()=>{
 const x=twistConversions(800);
 assert.ok(Math.abs(x.tpi-800/39.3701)<1e-12);
 assert.throws(()=>twistConversions(0));
});
test('ring yarn twist coefficient exposes conventions and caveat',()=>{
 const x=twistCoefficient(20,800);
 const expectedMetric = 800 / Math.sqrt(1000 / 20);
 const expectedEnglish = (800 / 39.3701) / Math.sqrt(590.5 / 20);
 assert.ok(Math.abs(x.alphaMetric - expectedMetric) < 1e-12);
 assert.ok(Math.abs(x.alphaEnglish - expectedEnglish) < 1e-12);
 assert.ok(Math.abs(x.alphaMetric / x.alphaEnglish - 39.3701 * Math.sqrt(590.5 / 1000)) < 1e-12);
 assert.match(x.conventionNote, /alpha_m = TPM \/ sqrt\(Nm\)/);
});
test('ring machine draft multiplication rejects empty and invalid inputs',()=>{
 assert.equal(multiplyDrafts([2,3,4]),24);
 assert.throws(()=>multiplyDrafts([]));
 assert.throws(()=>multiplyDrafts([2,0]));
});
test('ring cop weight separates net yarn and aggregate kg',()=>{
 assert.deepEqual(copWeight(1250,80,10),{grossBobbinGrams:1250,cardboardTubeTareGrams:80,netYarnPerBobbinGrams:1170,netCopGrams:1170,totalKg:11.7});
 assert.throws(()=>copWeight(80,80,1));
 assert.throws(()=>copWeight(70,80,1));
 assert.throws(()=>copWeight(1250,-1,1));
 assert.throws(()=>copWeight(1250,80,1.5));
});
test('ring machine scenario comparison requires at least two named machine cases',()=>{
 assert.deepEqual(compareRingMachineScenarios([{machineModel:'Rieter reference A'},{machineModel:'Rieter reference B'}]),[{scenario:1,machineModel:'Rieter reference A'},{scenario:2,machineModel:'Rieter reference B'}]);
 assert.throws(()=>compareRingMachineScenarios([{machineModel:'only'}]));
 assert.throws(()=>compareRingMachineScenarios([{machineModel:'A'},{}]));
});

test("twist conversions reject overflow and underflow instead of returning invalid values", () => {
 assert.ok(Number.isFinite(twistConversions(Number.MAX_VALUE).tpi));
 assert.throws(() => twistConversions(Number.MIN_VALUE), /sonlu ve pozitif/);
});

test("twist coefficients reject non-finite and underflowed coefficient results", () => {
 assert.throws(() => twistCoefficient(Number.MAX_VALUE, Number.MAX_VALUE), /sonlu ve pozitif/);
 assert.throws(() => twistCoefficient(Number.MIN_VALUE, Number.MIN_VALUE), /sonlu ve pozitif/);
});
