import test from "node:test";
import assert from "node:assert/strict";
import { calculateRieterG38MachineLengthMm } from "../src/core/g38-machine-length-calculations.js";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";

const example = {
  spindleCount: 1824,
  spindleGaugeMm: 70,
  suctionConfiguration: "double-sided",
  endConfiguration: "winder-link",
  intermediateDrive: "with-imd",
  rawMaterialCategory: "cotton"
};

test("G38 brochure example calculates exactly 70,076 mm", () => {
  const result = calculateRieterG38MachineLengthMm(example);
  assert.equal(result.spindleSectionLengthMm, 63840);
  assert.equal(result.intermediateDriveMm, 600);
  assert.equal(result.fixedLengthMm, 5636);
  assert.equal(result.totalLengthMm, 70076);
});

test("G38 single-sided ROBOload example uses the correct fixed C", () => {
  const result = calculateRieterG38MachineLengthMm({
    spindleCount: 1248, spindleGaugeMm: 70,
    suctionConfiguration: "single-sided", endConfiguration: "roboload",
    intermediateDrive: "without-imd", rawMaterialCategory: "other"
  });
  assert.equal(result.fixedLengthMm, 5185);
  assert.equal(result.totalLengthMm, 48865);
});

test("G38 machine-length limits preserve gauge and suction configuration constraints", () => {
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 1680, spindleGaugeMm: 75}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, suctionConfiguration: "single-sided"}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, intermediateDrive: "without-imd"}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 1296, suctionConfiguration: "double-sided", intermediateDrive: "with-imd", spindleGaugeMm: 70, rawMaterialCategory: "other"}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 1440, intermediateDrive: "without-imd", suctionConfiguration: "single-sided", spindleGaugeMm: 70, rawMaterialCategory: "other"}));
  assert.doesNotThrow(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 1440, intermediateDrive: "without-imd", suctionConfiguration: "single-sided", spindleGaugeMm: 70, rawMaterialCategory: "cotton"}));
});

test("G38 machine length rejects invalid section counts and unsupported options", () => {
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 300}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleGaugeMm: 72}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, endConfiguration: "unknown"}));
});

test("G38 machine-length formula is registered in the canonical Rieter engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.has("rieter.g38.machine-length"), true);
  const result = engine.run("rieter.g38.machine-length", example);
  assert.equal(result.value.totalLengthMm, 70076);
});
