import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { createSkillCalculationDefinitions } from "../src/core/register-skill-calculations.js";
import { toTex, fromTex, twistConversions, twistCoefficient, copWeight } from "../src/core/skill-calculations.js";

test("skill calculations are registered in the canonical engine without a parallel registry", () => {
  const engine = createRieterRingCalculationEngine();
  const definitions = createSkillCalculationDefinitions();
  assert.equal(definitions.length, 14);
  for (const definition of definitions) assert.ok(engine.has(definition.id), definition.id);
  assert.equal(engine.list().length, 111);
});

test("count conversion engine results preserve helper parity and declared conventions", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.run("ring.count.to-tex", { value: 250, unit: "dtex" }).value, toTex(250, "dtex"));
  assert.equal(engine.run("ring.count.to-tex", { value: 40, unit: "nm" }).value, 25);
  assert.equal(engine.run("ring.count.to-tex", { value: 23.62, unit: "ne" }).value, toTex(23.62, "ne"));
  assert.equal(engine.run("ring.count.from-tex.nm", { tex: 25 }).value, fromTex(25).nm);
  assert.equal(engine.run("ring.count.from-tex.ne", { tex: 25 }).value, fromTex(25).ne);
  assert.equal(engine.run("ring.count.from-tex.dtex", { tex: 25 }).value, fromTex(25).dtex);
  assert.throws(() => engine.run("ring.count.to-tex", { value: 20, unit: "unsupported" }), /Unsupported value/);
  assert.throws(() => engine.run("ring.count.to-tex", { value: 20, unit: "tex", extra: 1 }), /Unknown inputs/);
});

test("twist conversion and cop mass calculations preserve helper parity", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.run("ring.twist.tpm-to-tpi", { tpm: 800 }).value, twistConversions(800).tpi);
  assert.equal(engine.run("ring.twist.coefficient.metric", { yarnTex: 20, twistTpm: 800 }).value, twistCoefficient(20, 800).alphaMetric);
  assert.equal(engine.run("ring.twist.coefficient.english", { yarnTex: 20, twistTpm: 800 }).value, twistCoefficient(20, 800).alphaEnglish);
  assert.equal(engine.run("ring.package.net-cop-weight", { grossBobbinGrams: 1250, cardboardTubeTareGrams: 80 }).value, 1170);
  assert.equal(engine.run("ring.package.total-net-yarn-mass", { grossBobbinGrams: 1250, cardboardTubeTareGrams: 80, bobbinCount: 10 }).value, copWeight(1250, 80, 10).totalKg);
  assert.throws(() => engine.run("ring.package.total-net-yarn-mass", { grossBobbinGrams: 80, cardboardTubeTareGrams: 80, bobbinCount: 10 }));
  assert.throws(() => engine.run("ring.package.total-net-yarn-mass", { grossBobbinGrams: 1250, cardboardTubeTareGrams: 80, bobbinCount: 1.5 }));
});


test("roving package length and runtime derive from net bobbin mass and tex", () => {
  const engine = createRieterRingCalculationEngine();
  const packageInput = { grossBobbinGrams: 1250, cardboardTubeTareGrams: 80, rovingTex: 500 };
  const netGrams = 1170;
  const expectedLengthM = netGrams * 1000 / 500;
  assert.equal(engine.run("ring.roving.package-length", packageInput).value, expectedLengthM);
  const rateInput = { spindleRpm: 18000, twistTpm: 800, rovingTex: 500, outputYarnTex: 25 };
  const deliveryMPerMin = 18000 / 800;
  const feedMPerMin = deliveryMPerMin / (500 / 25);
  assert.equal(engine.run("ring.roving.feed-speed-from-spindle", rateInput).value, feedMPerMin);
  const runtime = engine.run("ring.roving.package-runtime", { ...packageInput, ...rateInput }).value;
  assert.equal(runtime, expectedLengthM / feedMPerMin);
  const remaining = engine.run("ring.roving.remaining-runtime", { remainingNetRovingGrams: 585, ...rateInput }).value;
  assert.equal(remaining, (585 * 1000 / 500) / feedMPerMin);
});

test("roving consumption scales by active spindles and rejects impossible counts", () => {
  const engine = createRieterRingCalculationEngine();
  const input = { spindleRpm: 18000, twistTpm: 800, rovingTex: 500, outputYarnTex: 25, machineSpindleCount: 1824, activeSpindleCount: 1824 };
  const feedMPerMin = (18000 / 800) / (500 / 25);
  const expectedKgPerHour = 500 * feedMPerMin * 1824 * 0.00006;
  assert.equal(engine.run("ring.roving.machine-consumption", input).value, expectedKgPerHour);
  assert.throws(() => engine.run("ring.roving.machine-consumption", { ...input, activeSpindleCount: 1825 }));
  assert.throws(() => engine.run("ring.roving.package-length", { grossBobbinGrams: 80, cardboardTubeTareGrams: 80, rovingTex: 500 }));
  assert.throws(() => engine.run("ring.roving.feed-speed-from-spindle", { spindleRpm: 18000, twistTpm: 800, rovingTex: 20, outputYarnTex: 25 }));
});
