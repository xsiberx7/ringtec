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
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 1248, suctionConfiguration: "double-sided", intermediateDrive: "with-imd", spindleGaugeMm: 70, rawMaterialCategory: "other"}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 1440, intermediateDrive: "without-imd", suctionConfiguration: "single-sided", spindleGaugeMm: 70, rawMaterialCategory: "other"}));
  assert.doesNotThrow(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 1440, intermediateDrive: "without-imd", suctionConfiguration: "single-sided", spindleGaugeMm: 70, rawMaterialCategory: "cotton"}));
});

test("G38 144-spindle minimum is available only with explicit special-order selection", () => {
  const special = {
    spindleCount: 144,
    spindleGaugeMm: 70,
    suctionConfiguration: "single-sided",
    endConfiguration: "winder-link",
    intermediateDrive: "without-imd",
    rawMaterialCategory: "cotton",
    special144SpindleConfiguration: true
  };
  assert.throws(() => calculateRieterG38MachineLengthMm({...special, special144SpindleConfiguration: false}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...special, special144SpindleConfiguration: true, spindleCount: 192}));
  const result = calculateRieterG38MachineLengthMm(special);
  assert.equal(result.spindleSectionLengthMm, 5040);
  assert.equal(result.fixedLengthMm, 4180);
  assert.equal(result.totalLengthMm, 9220);
});

test("G38 machine length rejects invalid section counts and unsupported options", () => {
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleCount: 300}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, spindleGaugeMm: 72}));
  assert.throws(() => calculateRieterG38MachineLengthMm({...example, endConfiguration: "unknown"}));
});

test("G38 144-spindle special order is accepted by the canonical engine only when explicitly selected", () => {
  const engine = createRieterRingCalculationEngine();
  const result = engine.run("rieter.g38.machine-length", {
    spindleCount: 144,
    spindleGaugeMm: 70,
    suctionConfiguration: "single-sided",
    endConfiguration: "winder-link",
    intermediateDrive: "without-imd",
    rawMaterialCategory: "cotton",
    special144SpindleConfiguration: true
  });
  assert.equal(result.value, 9220);
  assert.throws(() => engine.run("rieter.g38.machine-length", {
    spindleCount: 144,
    spindleGaugeMm: 70,
    suctionConfiguration: "single-sided",
    endConfiguration: "winder-link",
    intermediateDrive: "without-imd",
    rawMaterialCategory: "cotton",
    special144SpindleConfiguration: false
  }));
});

test("G38 machine-length formula is registered in the canonical Rieter engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.has("rieter.g38.machine-length"), true);
  const result = engine.run("rieter.g38.machine-length", example);
  assert.equal(result.value, 70076);
});


test("G38 machine-length equation is consistent across every supported suction and machine-end combination", () => {
  const fixedLengths = {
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

  for (const [suctionConfiguration, ends] of Object.entries(fixedLengths)) {
    for (const [endConfiguration, expectedFixedLengthMm] of Object.entries(ends)) {
      for (const intermediateDrive of ["with-imd", "without-imd"]) {
        if (suctionConfiguration === "double-sided" && intermediateDrive === "without-imd") continue;
        const spindleCount = suctionConfiguration === "double-sided" ? 1296 : 1248;
        const result = calculateRieterG38MachineLengthMm({
          spindleCount,
          spindleGaugeMm: 70,
          suctionConfiguration,
          endConfiguration,
          intermediateDrive,
          rawMaterialCategory: "other"
        });
        const expectedIntermediateDriveMm = intermediateDrive === "with-imd" ? 600 : 0;
        assert.equal(result.fixedLengthMm, expectedFixedLengthMm);
        assert.equal(result.intermediateDriveMm, expectedIntermediateDriveMm);
        assert.equal(
          result.totalLengthMm,
          spindleCount / 2 * 70 + expectedIntermediateDriveMm + expectedFixedLengthMm,
          `${suctionConfiguration} / ${endConfiguration} / ${intermediateDrive}`
        );
      }
    }
  }
});

test("G38 spindle-count capacity follows the selected 70 mm or 75 mm gauge", () => {
  const base = {
    suctionConfiguration: "double-sided",
    endConfiguration: "winder-link",
    intermediateDrive: "with-imd",
    rawMaterialCategory: "cotton"
  };
  assert.doesNotThrow(() => calculateRieterG38MachineLengthMm({
    ...base, spindleCount: 1824, spindleGaugeMm: 70
  }));
  assert.doesNotThrow(() => calculateRieterG38MachineLengthMm({
    ...base, spindleCount: 1632, spindleGaugeMm: 75
  }));
  assert.throws(() => calculateRieterG38MachineLengthMm({
    ...base, spindleCount: 1872, spindleGaugeMm: 70
  }), /İğ sayısı/);
  assert.throws(() => calculateRieterG38MachineLengthMm({
    ...base, spindleCount: 1680, spindleGaugeMm: 75
  }), /İğ sayısı/);
});
