import test from "node:test";
import assert from "node:assert/strict";
import { calculateIntegratedRovingToCopSimulation } from "../src/core/integrated-roving-to-cop-simulation.js";

const base = {
  rovingCount: 2, rovingUnit: "nm", rovingMassKg: 100,
  yarnCount: 20, yarnUnit: "ne", elastanePercent: 5,
  lossPercent: 2, netCopMassG: 50, targetKg: 80,
  fibres: [{name:"Pamuk",percent:60},{name:"Viskon",percent:40}]
};

test("fitilden kops'a simülasyon hazır fitil karışımını ve iki elastan senaryosunu hesaplar", () => {
  const result = calculateIntegratedRovingToCopSimulation(base);
  assert.equal(result.rovingTex, 500);
  assert.equal(result.netSheathMassKg, 98);
  assert.equal(result.fibreMassBreakdown.length, 2);
  assert.equal(result.scenarios.length, 2);
  assert.equal(result.scenarios[0].elastaneMassKg, 0);
  assert.ok(result.scenarios[1].elastaneMassKg > 0);
  assert.equal(result.scenarios[0].copCountAvailable, 1960);
  assert.equal(result.scenarios[0].requiredCopCount, 1600);
});

test("elyaf karışım yüzdeleri tam yüzde yüz olmalıdır", () => {
  assert.throws(() => calculateIntegratedRovingToCopSimulation({...base, fibres:[{name:"Pamuk",percent:80}]}), /toplamı %100/);
});

test("elastan oranı nihai kütle yüzdesi olarak sınırlandırılır", () => {
  assert.throws(() => calculateIntegratedRovingToCopSimulation({...base, elastanePercent:100}), /küçük olmalıdır/);
});

test("eksik elyaf adı ve geçersiz fitil miktarı reddedilir", () => {
  assert.throws(() => calculateIntegratedRovingToCopSimulation({...base, fibres:[{name:"",percent:100}]}), /adı eksik/);
  assert.throws(() => calculateIntegratedRovingToCopSimulation({...base, rovingMassKg:0}), /sıfırdan büyük/);
});

test("hedef kg ve kops net kütlesi sonuçları tam kops hesabıyla eşleşir", () => {
  const result = calculateIntegratedRovingToCopSimulation(base);
  assert.equal(result.scenarios[0].requiredCopCount, 1600);
  assert.equal(result.scenarios[0].targetCopMassKg, 80);
});
