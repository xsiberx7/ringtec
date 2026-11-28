import test from "node:test";
import assert from "node:assert/strict";
import { calculateKopsFillSimulation, yarnCountToTex } from "../src/core/kops-fill-simulation.js";

const input = {
  yarnCount: "20", yarnUnit: "ne", twistTpm: "800", spindleRpm: "18000",
  activeSpindleCount: "1200", cycles: "1",
  tubeDiameterMm: "35", windingHeightMm: "150", taperDifferenceMm: "8",
  targetMeanDiameterMm: "90", effectiveDensity: "0.42",
  startSpindleRpm: "3000", accelerationMinutes: "2", normalRunMinutes: "30",
  decelerationMinutes: "2", doffingSpindleRpm: "0", doffingMinutes: "3"
};

test("yarn count systems convert to tex consistently", () => {
  assert.equal(yarnCountToTex("20", "ne"), 590.5 / 20);
  assert.equal(yarnCountToTex("29.525", "nm"), 1000 / 29.525);
  assert.equal(yarnCountToTex("200", "dtex"), 20);
  assert.equal(yarnCountToTex("20", "tex"), 20);
  assert.throws(() => yarnCountToTex("20", "unknown"));
});

test("conical package simulation integrates winding phases and excludes doffing from yarn delivery", () => {
  const result = calculateKopsFillSimulation(input);
  assert.ok(result.currentMeanDiameterMm > result.tubeDiameterMm);
  assert.equal(result.currentTopDiameterMm - result.currentBottomDiameterMm, 8);
  assert.equal(result.totalCycleMinutes, 37);
  assert.equal(result.windingMinutes, 34);
  assert.equal(result.profile.doffingMinutes, 3);
  assert.ok(result.yarnLengthPerCopM > 0);
  assert.ok(result.yarnMassPerCopG > 0);
  assert.ok(result.fillPercent > 0 && result.fillPercent < 100);
  assert.ok(Object.isFrozen(result));
});

test("additional cycles increase mass and package diameter", () => {
  const one = calculateKopsFillSimulation(input);
  const two = calculateKopsFillSimulation({ ...input, cycles: "2" });
  assert.ok(two.yarnMassPerCopG > one.yarnMassPerCopG);
  assert.ok(two.currentMeanDiameterMm > one.currentMeanDiameterMm);
});

test("rejects incomplete profile, invalid geometry and target capacity overflow", () => {
  assert.throws(() => calculateKopsFillSimulation({ ...input, doffingMinutes: "" }), /tamamını girin/);
  assert.throws(() => calculateKopsFillSimulation({ ...input, targetMeanDiameterMm: "35" }), /masura dış çapından büyük/);
  assert.throws(() => calculateKopsFillSimulation({ ...input, cycles: "1000" }), /hedef kops kapasitesini aşıyor/);
  assert.throws(() => calculateKopsFillSimulation({ ...input, effectiveDensity: "0" }), /Efektif paket yoğunluğu/);
});
