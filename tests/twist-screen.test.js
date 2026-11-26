import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateTwistResults } from "../src/ui/twist-screen.js";

test("twist workflow returns canonical formula traces for all four results", () => {
  const result = calculateTwistResults(createRieterRingCalculationEngine(), {
    yarnTex: "20", twistTpm: "800", spindleRpm: "16000"
  });
  assert.equal(result.traces.length, 8);
  assert.deepEqual(result.traces.map(trace => trace.calculationId), [
    "ring.twist.tpm-to-tpi",
    "ring.count.from-tex.nm",
    "ring.count.from-tex.ne",
    "ring.twist.coefficient.metric",
    "ring.twist.coefficient.english",
    "ring.delivery.from-twist",
    "ring.twist.from-speed",
    "ring.delivery.from-twist"
  ]);
  assert.ok(result.traces.every(trace => trace.formula && trace.version && Array.isArray(trace.assumptions)));
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.values));
  assert.ok(Object.isFrozen(result.traces));
});

test("twist workflow accepts Turkish decimal commas", () => {
  const result = calculateTwistResults(createRieterRingCalculationEngine(), {
    yarnTex: "20,5", twistTpm: "800,5", spindleRpm: "16000"
  });
  assert.equal(result.values.yarnTex, 20.5);
  assert.equal(result.values.twistTpm, 800.5);
});

test("twist workflow rejects blank, zero, negative and non-finite inputs", () => {
  const engine = createRieterRingCalculationEngine();
  for (const raw of [
    { yarnTex: "", twistTpm: "800", spindleRpm: "16000" },
    { yarnTex: "20", twistTpm: "0", spindleRpm: "16000" },
    { yarnTex: "20", twistTpm: "-1", spindleRpm: "16000" },
    { yarnTex: "20", twistTpm: "800", spindleRpm: "Infinity" }
  ]) assert.throws(() => calculateTwistResults(engine, raw));
});

test("twist screen exposes trace details and bounded local history controls", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/twist-screen.js", import.meta.url), "utf8");
  assert.match(source, /renderCalculationTraceList\(result\.traces\)/);
  assert.match(source, /calculation-trace\.js/);
  assert.match(source, /saveCalculationHistory/);
  assert.match(source, /clear-twist-history/);
});


test("twist history reads and clears only twist workflow entries", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/twist-screen.js", import.meta.url), "utf8");
  assert.match(source, /readCalculationHistory\(storage, "ring\.twist\.calculation-workflow"\)/);
  assert.match(source, /clearCalculationHistory\(storage, "ring\.twist\.calculation-workflow"\)/);
});


test("screen reports local calculation history storage status", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/twist-screen.js", import.meta.url), "utf8");
  assert.match(source, /getCalculationHistoryStorageStatus/);
  assert.match(source, /id="twist-history-status" role="status"/);
  assert.match(source, /Hesaplama yapıldı ancak geçmişe kaydedilemedi/);
});

test("twist workflow rejects coercible or ambiguous numeric strings", () => {
 const engine = createRieterRingCalculationEngine();
 for (const value of ["0x14", "1,2.3", "true", " ", true, null]) {
  assert.throws(() => calculateTwistResults(engine, {
   yarnTex: value, twistTpm: "800", spindleRpm: "16000"
  }));
 }
});

test("twist workflow closes forward and reverse TPM, delivery and spindle RPM relationships", () => {
  const result = calculateTwistResults(createRieterRingCalculationEngine(), {
    yarnTex: "20", twistTpm: "800", spindleRpm: "16000"
  });
  assert.equal(result.delivery, 20);
  assert.equal(result.reverseTwist, 800);
  assert.equal(result.reverseDelivery, 20);
  assert.equal(result.reconstructedRpm, 16000);
  assert.equal(result.closure.twistTpmDifference, 0);
  assert.equal(result.closure.deliveryMMinDifference, 0);
  assert.equal(result.closure.spindleRpmDifference, 0);
  assert.equal(result.nm, 50);
  assert.equal(result.ne, 29.525);
  assert.ok(Object.isFrozen(result.closure));
});

test("twist workflow exposes numerical closure values without arbitrary tolerances", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/twist-screen.js", import.meta.url), "utf8");
  assert.match(source, /Kapanış farkları/);
  assert.match(source, /tolerans veya makine kabul limiti tanımlanmaz/);
});
