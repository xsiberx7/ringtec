import test from "node:test";
import assert from "node:assert/strict";
import { calculateRieterK48MachineLengthMm } from "../src/core/k48-machine-length-calculations.js";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";

const brochureExample = {
  spindleCount: 1824,
  spindleGaugeMm: 70,
  suctionConfiguration: "double-sided",
  endConfiguration: "winder-link",
  intermediateDrive: "with-imd",
  rawMaterialCategory: "cotton"
};

test("K48 V6 brochure example calculates exactly 70,106 mm with its 630 mm IMD", () => {
  const result = calculateRieterK48MachineLengthMm(brochureExample);
  assert.equal(result.spindleSectionLengthMm, 63840);
  assert.equal(result.intermediateDriveMm, 630);
  assert.equal(result.fixedLengthMm, 5636);
  assert.equal(result.totalLengthMm, 70106);
});

test("K48 uses its gauge-specific IMD dimensions, not G37/G38 dimensions", () => {
  const at70 = calculateRieterK48MachineLengthMm(brochureExample);
  const at75 = calculateRieterK48MachineLengthMm({
    ...brochureExample,
    spindleCount: 1632,
    spindleGaugeMm: 75
  });
  assert.equal(at70.intermediateDriveMm, 630);
  assert.equal(at75.intermediateDriveMm, 600);
  assert.equal(at75.spindleSectionLengthMm, 61200);
  assert.equal(at75.totalLengthMm, 67436);
});

test("K48 fixed C dimensions are selected for each suction and machine-end combination", () => {
  const fixed = {
    "single-sided": {
      "roboload-wildload": 5828,
      "roboload": 5185,
      "winder-link": 4180
    },
    "double-sided": {
      "roboload-wildload": 7284,
      "roboload": 6641,
      "winder-link": 5636
    }
  };
  for (const [suctionConfiguration, ends] of Object.entries(fixed)) {
    for (const [endConfiguration, fixedLengthMm] of Object.entries(ends)) {
      const spindleCount = suctionConfiguration === "double-sided" ? 1296 : 1248;
      const result = calculateRieterK48MachineLengthMm({
        ...brochureExample,
        spindleCount,
        suctionConfiguration,
        endConfiguration,
        intermediateDrive: "with-imd"
      });
      assert.equal(result.fixedLengthMm, fixedLengthMm);
      assert.equal(
        result.totalLengthMm,
        spindleCount / 2 * 70 + 630 + fixedLengthMm
      );
    }
  }
});

test("K48 enforces gauge-specific spindle capacity and single-sided suction maximum", () => {
  assert.doesNotThrow(() => calculateRieterK48MachineLengthMm(brochureExample));
  assert.doesNotThrow(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, spindleCount: 1632, spindleGaugeMm: 75
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, spindleCount: 1872
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, spindleCount: 1680, spindleGaugeMm: 75
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, spindleCount: 1488, suctionConfiguration: "single-sided"
  }));
});

test("K48 double-sided suction requires at least 1,296 spindles and IMD", () => {
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, spindleCount: 1248
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, intermediateDrive: "without-imd"
  }));
  assert.doesNotThrow(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, spindleCount: 1296
  }));
});

test("K48 no-IMD spindle limits depend on gauge and material group", () => {
  const base = {
    ...brochureExample,
    suctionConfiguration: "single-sided",
    intermediateDrive: "without-imd"
  };
  assert.doesNotThrow(() => calculateRieterK48MachineLengthMm({
    ...base, spindleCount: 1440, spindleGaugeMm: 70, rawMaterialCategory: "cotton"
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...base, spindleCount: 1440, spindleGaugeMm: 70, rawMaterialCategory: "other"
  }));
  assert.doesNotThrow(() => calculateRieterK48MachineLengthMm({
    ...base, spindleCount: 1248, spindleGaugeMm: 75, rawMaterialCategory: "other"
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...base, spindleCount: 1296, spindleGaugeMm: 75, rawMaterialCategory: "other"
  }));
});

test("K48 144-spindle configuration requires explicit on-request selection", () => {
  const special = {
    ...brochureExample,
    spindleCount: 144,
    suctionConfiguration: "single-sided",
    intermediateDrive: "without-imd",
    special144SpindleConfiguration: true
  };
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...special, special144SpindleConfiguration: false
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...special, spindleCount: 192
  }));
  assert.equal(calculateRieterK48MachineLengthMm(special).totalLengthMm, 9220);
});

test("K48 rejects invalid counts, gauge, options and material values", () => {
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, spindleCount: 1300
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, spindleGaugeMm: 72
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, endConfiguration: "unknown"
  }));
  assert.throws(() => calculateRieterK48MachineLengthMm({
    ...brochureExample, rawMaterialCategory: "unknown"
  }));
});

test("K48 machine-length calculation is registered in the canonical engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.has("rieter.k48.machine-length"), true);
  assert.equal(engine.run("rieter.k48.machine-length", brochureExample).value, 70106);
});
