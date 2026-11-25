import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { createSkillCalculationDefinitions } from "../src/core/register-skill-calculations.js";
import { toTex, fromTex, twistConversions, copWeight } from "../src/core/skill-calculations.js";

test("skill calculations are registered in the canonical engine without a parallel registry", () => {
  const engine = createRieterRingCalculationEngine();
  const definitions = createSkillCalculationDefinitions();
  assert.equal(definitions.length, 7);
  for (const definition of definitions) assert.ok(engine.has(definition.id), definition.id);
  assert.equal(engine.list().length, 34);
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
  assert.equal(engine.run("ring.package.net-cop-weight", { grossBobbinGrams: 1250, cardboardTubeTareGrams: 80 }).value, 1170);
  assert.equal(engine.run("ring.package.total-net-yarn-mass", { grossBobbinGrams: 1250, cardboardTubeTareGrams: 80, bobbinCount: 10 }).value, copWeight(1250, 80, 10).totalKg);
  assert.throws(() => engine.run("ring.package.total-net-yarn-mass", { grossBobbinGrams: 80, cardboardTubeTareGrams: 80, bobbinCount: 10 }));
  assert.throws(() => engine.run("ring.package.total-net-yarn-mass", { grossBobbinGrams: 1250, cardboardTubeTareGrams: 80, bobbinCount: 1.5 }));
});
