import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { calculateDraftingResults, calculateReverseDraftingResults, calculateDraftingMeasurementSeries, calculateDraftingSensitivity, calculateDraftingMeasurementCrossValidation, calculateDraftingMeasurementErrorPropagation } from "../src/ui/drafting-screen.js";

const forward = {
  inputTex: "100", outputTex: "20",
  frontRollerDiameterMm: "28", frontRollerRpm: "300",
  middleRollerDiameterMm: "28", middleRollerRpm: "100",
  backRollerDiameterMm: "28", backRollerRpm: "50"
};
const reverse = {
  targetTotalDraft: "20", targetBreakDraft: "2",
  frontRollerDiameterMm: "28", middleRollerDiameterMm: "28",
  backRollerDiameterMm: "28", backRollerRpm: "50"
};

test("forward drafting workflow exposes every canonical calculation trace", () => {
  const result = calculateDraftingResults(createRieterRingCalculationEngine(), forward);
  assert.equal(result.traces.length, 8);
  assert.deepEqual(result.traces.map(trace => trace.calculationId), [
    "ring.draft.from-linear-density",
    "ring.draft.break-from-roller-speeds",
    "ring.draft.main-from-roller-speeds",
    "ring.draft.total-from-three-roller-speeds",
    "ring.roller.surface-speed",
    "ring.roller.surface-speed",
    "ring.roller.surface-speed",
    "ring.draft.required-input-tex"
  ]);
  assert.ok(result.traces.every(trace => trace.formula && trace.version && Array.isArray(trace.assumptions)));
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.values));
  assert.ok(Math.abs(result.zoneProductDifference) < 1e-12);
  assert.ok(Object.isFrozen(result.traces));
});

test("forward drafting workflow accepts Turkish decimal commas", () => {
  const result = calculateDraftingResults(createRieterRingCalculationEngine(), { ...forward, inputTex: "100,5" });
  assert.equal(result.values.inputTex, 100.5);
});

test("forward drafting workflow rejects invalid and non-positive inputs", () => {
  for (const raw of [{ ...forward, inputTex: "" }, { ...forward, outputTex: "0" }, { ...forward, frontRollerRpm: "Infinity" }]) {
    assert.throws(() => calculateDraftingResults(createRieterRingCalculationEngine(), raw));
  }
});

test("reverse drafting workflow traces target RPM and surface speed calculations", () => {
  const result = calculateReverseDraftingResults(createRieterRingCalculationEngine(), reverse);
  assert.equal(result.traces.length, 9);
  assert.deepEqual(result.traces.slice(0, 3).map(trace => trace.calculationId), [
    "ring.draft.reverse-middle-rpm",
    "ring.draft.reverse-front-rpm",
    "ring.draft.reverse-main-ratio"
  ]);
  assert.ok(result.traces.every(trace => trace.formula && trace.version));
  assert.ok(Object.isFrozen(result.inputs));
  assert.ok(Math.abs(result.roundTripTotalDifference) < 1e-10);
  assert.ok(Math.abs(result.roundTripBreakDifference) < 1e-10);
  assert.equal(result.roundTripTotalDraft, 20);
});

test("reverse drafting workflow rejects break draft equal to or above total draft", () => {
  assert.throws(() => calculateReverseDraftingResults(createRieterRingCalculationEngine(), {
    ...reverse, targetBreakDraft: "20"
  }));
  assert.throws(() => calculateReverseDraftingResults(createRieterRingCalculationEngine(), {
    ...reverse, targetBreakDraft: "21"
  }));
});

test("drafting screen renders trace and local history controls for both workflows", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /renderCalculationTraceList\(result\.traces\)/);
  assert.match(source, /saveCalculationHistory/);
  assert.match(source, /clear-drafting-history/);
  assert.match(source, /<span>Koparma çekimi<\/span>/);
  assert.match(source, /<span>Ana çekim<\/span>/);
  assert.doesNotMatch(source, /break draft|main draft/i);
});


test("drafting history is scoped to forward and reverse drafting workflows", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /readCalculationHistory\(storage, "ring\.draft\.\*"\)/);
  assert.match(source, /clearCalculationHistory\(storage, "ring\.draft\.\*"\)/);
});


test("screen reports local calculation history storage status", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /getCalculationHistoryStorageStatus/);
  assert.match(source, /id="drafting-history-status" role="status"/);
  assert.match(source, /Hesaplama yapıldı ancak geçmişe kaydedilemedi/);
});

test("forward and reverse drafting workflows reject coercible and ambiguous inputs", () => {
 const engine = createRieterRingCalculationEngine();
 for (const value of ["0x64", "1,2.3", "Infinity", " ", true, null]) {
  assert.throws(() => calculateDraftingResults(engine, { ...forward, inputTex: value }));
  assert.throws(() => calculateReverseDraftingResults(engine, { ...reverse, targetTotalDraft: value }));
 }
});

test("forward drafting workflow compares theoretical input and output mass flow per end", () => {
  const result = calculateDraftingResults(createRieterRingCalculationEngine(), forward);
  assert.ok(Math.abs(result.inputMassFlowKgPerHourPerEnd - (100 * result.backSpeed * 60 / 1000000)) < 1e-14);
  assert.ok(Math.abs(result.outputMassFlowKgPerHourPerEnd - (20 * result.frontSpeed * 60 / 1000000)) < 1e-14);
  assert.ok(Math.abs(result.massFlowDifferenceKgPerHourPerEnd - (result.outputMassFlowKgPerHourPerEnd - result.inputMassFlowKgPerHourPerEnd)) < 1e-14);
  assert.ok(Math.abs(result.massFlowDifferencePercent - 20) < 1e-10);
});

test("mass-flow closure is zero when roller draft equals the tex draft", () => {
  const result = calculateDraftingResults(createRieterRingCalculationEngine(), { ...forward, inputTex: "120" });
  assert.ok(Math.abs(result.massFlowDifferenceKgPerHourPerEnd) < 1e-14);
  assert.ok(Math.abs(result.massFlowDifferencePercent) < 1e-10);
});

test("drafting screen explains the theoretical mass-flow boundary", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Fitil giriş kütle akışı/);
  assert.match(source, /ideal ve kayıpsız akış varsayımıyla/);
});


test("drafting sensitivity returns exact nominal values when uncertainties are zero", () => {
  const result = calculateDraftingSensitivity(createRieterRingCalculationEngine(), {
    ...forward, texUncertaintyPercent:"0", diameterUncertaintyPercent:"0", rpmUncertaintyPercent:"0"
  });
  assert.equal(result.cornerEvaluations, 256);
  assert.equal(result.ranges.totalDraft.min, result.ranges.totalDraft.max);
  assert.equal(result.ranges.linearDraft.min, result.ranges.linearDraft.max);
  assert.equal(result.ranges.theoreticalOutputTex.min, result.ranges.theoreticalOutputTex.max);
  assert.ok(Math.abs(result.nominalTotalDraft - 6) < 1e-12);
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.ranges));
});

test("drafting sensitivity propagates tex, diameter and rpm uncertainty through all corners", () => {
  const result = calculateDraftingSensitivity(createRieterRingCalculationEngine(), {
    ...forward, texUncertaintyPercent:"1,5", diameterUncertaintyPercent:"0,2", rpmUncertaintyPercent:"0,1"
  });
  for (const range of Object.values(result.ranges)) {
    assert.ok(range.min > 0);
    assert.ok(range.max > range.min);
    assert.ok(Number.isFinite(range.min) && Number.isFinite(range.max));
  }
  assert.equal(result.uncertainty.texPercent, 1.5);
  assert.equal(result.uncertainty.diameterPercent, 0.2);
  assert.equal(result.uncertainty.rpmPercent, 0.1);
});

test("drafting sensitivity rejects invalid nominal and uncertainty inputs", () => {
  const engine = createRieterRingCalculationEngine();
  for (const patch of [
    {texUncertaintyPercent:"100"}, {diameterUncertaintyPercent:"-1"},
    {rpmUncertaintyPercent:"NaN"}, {frontRollerDiameterMm:"0"}
  ]) {
    assert.throws(() => calculateDraftingSensitivity(engine, {
      ...forward, texUncertaintyPercent:"0", diameterUncertaintyPercent:"0", rpmUncertaintyPercent:"0", ...patch
    }));
  }
});

test("drafting screen integrates a separate measurement-sensitivity workflow", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /drafting-sensitivity-form/);
  assert.match(source, /256 köşe hesabı/);
  assert.match(source, /calculateDraftingSensitivity/);
});


test("one-at-a-time drafting sensitivity reports all eight inputs and ranks output-tex span", () => {
  const result = calculateDraftingSensitivity(createRieterRingCalculationEngine(), {
    ...forward, texUncertaintyPercent:"1", diameterUncertaintyPercent:"0,5", rpmUncertaintyPercent:"0,25"
  });
  assert.equal(result.sensitivities.length, 8);
  assert.equal(new Set(result.sensitivities.map(item => item.key)).size, 8);
  assert.ok(result.sensitivities.every(item =>
    Number.isFinite(item.metrics.totalDraft.span) &&
    Number.isFinite(item.metrics.theoreticalOutputTex.span) &&
    Number.isFinite(item.metrics.inputMassFlowKgPerHourPerEnd.span) &&
    Number.isFinite(item.metrics.outputMassFlowKgPerHourPerEnd.span)
  ));
  for (let i = 1; i < result.sensitivities.length; i += 1) {
    assert.ok(result.sensitivities[i - 1].metrics.theoreticalOutputTex.span >= result.sensitivities[i].metrics.theoreticalOutputTex.span);
  }
  assert.ok(Object.isFrozen(result.sensitivities));
  assert.ok(result.sensitivities.every(item => Object.isFrozen(item) && Object.isFrozen(item.metrics)));
});

test("one-at-a-time drafting sensitivity gives zero spans for zero uncertainty", () => {
  const result = calculateDraftingSensitivity(createRieterRingCalculationEngine(), {
    ...forward, texUncertaintyPercent:"0", diameterUncertaintyPercent:"0", rpmUncertaintyPercent:"0"
  });
  assert.ok(result.sensitivities.every(item =>
    Object.values(item.metrics).every(metric => metric.span === 0 && metric.low === metric.high)
  ));
});

test("one-at-a-time drafting sensitivity respects grouped user uncertainty classes", () => {
  const texOnly = calculateDraftingSensitivity(createRieterRingCalculationEngine(), {
    ...forward, texUncertaintyPercent:"1", diameterUncertaintyPercent:"0", rpmUncertaintyPercent:"0"
  });
  const byTex = Object.fromEntries(texOnly.sensitivities.map(item => [item.key, item]));
  assert.ok(byTex.inputTex.metrics.theoreticalOutputTex.span > 0);
  assert.ok(byTex.outputTex.metrics.linearDraft.span > 0);
  assert.equal(byTex.frontRollerRpm.metrics.totalDraft.span, 0);
  assert.equal(byTex.backRollerDiameterMm.metrics.totalDraft.span, 0);
  const rpmOnly = calculateDraftingSensitivity(createRieterRingCalculationEngine(), {
    ...forward, texUncertaintyPercent:"0", diameterUncertaintyPercent:"0", rpmUncertaintyPercent:"1"
  });
  const byRpm = Object.fromEntries(rpmOnly.sensitivities.map(item => [item.key, item]));
  assert.ok(byRpm.frontRollerRpm.metrics.totalDraft.span > 0);
  assert.ok(byRpm.backRollerRpm.metrics.totalDraft.span > 0);
  assert.equal(byRpm.middleRollerRpm.metrics.totalDraft.span, 0);
});

test("drafting sensitivity UI explains one-at-a-time analysis limitations", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Tek değişkenli duyarlılık katkısı/);
  assert.match(source, /istatistiksel varyans katkısı değildir/);
  assert.match(source, /result\.sensitivities\.map/);
});


test("drafting measurement series reports descriptive statistics and nominal bias", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward,
    measurements_inputTex: "99,9; 100; 100,1",
    measurements_frontRollerRpm: "299; 301"
  });
  assert.equal(result.measuredFieldCount, 2);
  const tex = result.rows.find(row => row.key === "inputTex");
  assert.equal(tex.count, 3);
  assert.ok(Math.abs(tex.mean - 100) < 1e-12);
  assert.ok(Math.abs(tex.range - 0.2) < 1e-12);
  assert.ok(Math.abs(tex.sampleStandardDeviation - 0.1) < 1e-12);
  assert.equal(tex.bias, 0);
  const rpm = result.rows.find(row => row.key === "frontRollerRpm");
  assert.equal(rpm.count, 2);
  assert.equal(rpm.mean, 300);
  assert.ok(Math.abs(rpm.sampleStandardDeviation - Math.sqrt(2)) < 1e-12);
  assert.ok(Object.isFrozen(result) && Object.isFrozen(result.rows) && result.rows.every(Object.isFrozen));
});

test("drafting measurement series permits one reading without inventing sample deviation", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward, measurements_outputTex: "20,5"
  });
  const row = result.rows[0];
  assert.equal(row.count, 1);
  assert.equal(row.sampleStandardDeviation, null);
  assert.equal(row.coefficientOfVariationPercent, null);
  assert.ok(Math.abs(row.bias - 0.5) < 1e-12);
});

test("drafting measurement series rejects empty, malformed, non-positive and missing series", () => {
  const nominal = { ...forward };
  for (const value of ["20;", ";20", "20;;21", "20,1.2", "0", "-1", "Infinity"]) {
    assert.throws(() => calculateDraftingMeasurementSeries({
      ...nominal, measurements_outputTex: value
    }));
  }
  assert.throws(() => calculateDraftingMeasurementSeries(nominal), /En az bir ölçüm serisi/);
});

test("drafting measurement series rejects non-finite derived statistics", () => {
  assert.throws(() => calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex: "1e308;9e307"
  }), /sonlu/);
});

test("drafting measurement report is integrated with nominal sensitivity inputs", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /drafting-measurement-form/);
  assert.match(source, /calculateDraftingMeasurementSeries/);
  assert.match(source, /örnek standart sapmasıdır/);
  assert.match(source, /Nominal fark = ölçüm ortalaması − nominal giriş/);
});


test("measurement series compares repeatability and nominal bias with declared uncertainty bounds", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward,
    texUncertaintyPercent:"0,2", diameterUncertaintyPercent:"0,5", rpmUncertaintyPercent:"1",
    measurements_inputTex:"99,9;100;100,1",
    measurements_frontRollerRpm:"299;301"
  });
  const tex = result.rows.find(row => row.key === "inputTex");
  assert.equal(tex.uncertaintyPercent, 0.2);
  assert.ok(Math.abs(tex.repeatabilityToBoundRatio - 0.5) < 1e-10);
  assert.equal(tex.nominalBiasToBoundRatio, 0);
  const rpm = result.rows.find(row => row.key === "frontRollerRpm");
  assert.equal(rpm.uncertaintyPercent, 1);
  assert.ok(Math.abs(rpm.repeatabilityToBoundRatio - (Math.sqrt(2) / 300 * 100)) < 1e-10);
  assert.ok(Object.isFrozen(result.uncertainty));
});

test("measurement uncertainty comparison is undefined for single readings and zero declared bounds", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward, texUncertaintyPercent:"0", diameterUncertaintyPercent:"0", rpmUncertaintyPercent:"0",
    measurements_inputTex:"101", measurements_backRollerRpm:"50;50"
  });
  const tex = result.rows.find(row => row.key === "inputTex");
  assert.equal(tex.repeatabilityToBoundRatio, null);
  assert.equal(tex.nominalBiasToBoundRatio, null);
  assert.equal(tex.sampleStandardDeviation, null);
  const rpm = result.rows.find(row => row.key === "backRollerRpm");
  assert.equal(rpm.repeatabilityToBoundRatio, null);
});

test("measurement uncertainty comparison requires all uncertainty classes and validates bounds", () => {
  assert.throws(() => calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"100", texUncertaintyPercent:"1"
  }), /Çap belirsizliği girilmelidir/);
  for (const value of ["-0,1", "100", "NaN", "1.2.3"]) {
    assert.throws(() => calculateDraftingMeasurementSeries({
      ...forward, measurements_inputTex:"100", texUncertaintyPercent:value,
      diameterUncertaintyPercent:"1", rpmUncertaintyPercent:"1"
    }));
  }
});

test("measurement report renders uncertainty ratios without implying conformity", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Std\. sapma \/ belirsizlik/);
  assert.match(source, /Nominal sapma \/ belirsizlik/);
  assert.match(source, /uygunluk kararı değildir/);
});


test("measurement cross-validation uses observed input envelopes and declared bounds for missing series", () => {
  const result = calculateDraftingMeasurementCrossValidation(createRieterRingCalculationEngine(), {
    ...forward, texUncertaintyPercent:"1", diameterUncertaintyPercent:"0,5", rpmUncertaintyPercent:"0,25",
    measurements_inputTex:"99;100;101",
    measurements_frontRollerRpm:"299;300;301"
  });
  assert.equal(result.cornerEvaluations, 256);
  assert.equal(result.measuredFieldCount, 2);
  const inputTex = result.fieldComparisons.find(item => item.key === "inputTex");
  assert.equal(inputTex.measuredMin, 99);
  assert.equal(inputTex.measuredMax, 101);
  assert.equal(inputTex.extendsDeclaredRange, false);
  const outputTex = result.fieldComparisons.find(item => item.key === "outputTex");
  assert.equal(outputTex.measuredCount, 0);
  assert.equal(outputTex.measuredMin, null);
  assert.equal(outputTex.extendsDeclaredRange, null);
  assert.ok(result.outputComparisons.theoreticalOutputTex.min > 0);
  assert.ok(Number.isFinite(result.outputComparisons.theoreticalOutputTex.max));
  assert.ok(Object.isFrozen(result) && Object.isFrozen(result.fieldComparisons));
});

test("measurement cross-validation flags measured values outside user-declared input bounds", () => {
  const result = calculateDraftingMeasurementCrossValidation(createRieterRingCalculationEngine(), {
    ...forward, texUncertaintyPercent:"0,1", diameterUncertaintyPercent:"0,1", rpmUncertaintyPercent:"0,1",
    measurements_inputTex:"98;100;102",
    measurements_backRollerDiameterMm:"27;28;29"
  });
  const tex = result.fieldComparisons.find(item => item.key === "inputTex");
  assert.equal(tex.extendsDeclaredRange, true);
  assert.ok(tex.lowerExtension > 0 && tex.upperExtension > 0);
  const diameter = result.fieldComparisons.find(item => item.key === "backRollerDiameterMm");
  assert.equal(diameter.extendsDeclaredRange, true);
  assert.ok(result.outputComparisons.theoreticalOutputTex.expandsDeclaredRange);
});

test("measurement cross-validation preserves nominal sensitivity envelope when measured series match nominal", () => {
  const raw = {
    ...forward, texUncertaintyPercent:"1", diameterUncertaintyPercent:"0,5", rpmUncertaintyPercent:"0,25",
    measurements_inputTex:"100;100;100",
    measurements_outputTex:"20;20;20"
  };
  const result = calculateDraftingMeasurementCrossValidation(createRieterRingCalculationEngine(), raw);
  const input = result.fieldComparisons.find(item => item.key === "inputTex");
  assert.equal(input.extendsDeclaredRange, false);
  assert.equal(input.lowerExtension, 0);
  assert.equal(input.upperExtension, 0);
  assert.ok(result.outputComparisons.theoreticalOutputTex.min > 0);
});


test("measurement variability propagates through drafting outputs using first-order RSS", () => {
  const result = calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward,
    measurements_inputTex:"99;101",
    measurements_outputTex:"19,9;20,1",
    measurements_frontRollerRpm:"299;301",
    measurements_backRollerDiameterMm:"27,9;28,1"
  });
  assert.equal(result.method, "RSS_FIRST_ORDER_INDEPENDENT");
  assert.equal(result.measuredInputCount, 4);
  assert.equal(result.measuredSeriesCount, 4);
  assert.equal(result.excludedSingleReadingCount, 0);
  for (const output of Object.values(result.outputs)) {
    assert.ok(Number.isFinite(output.combinedStandardUncertainty));
    assert.ok(Number.isFinite(output.relativePercent));
    assert.equal(output.contributingInputCount, 4);
  }
  assert.ok(result.outputs.theoreticalOutputTex.combinedStandardUncertainty > 0);
  assert.ok(Object.isFrozen(result) && Object.isFrozen(result.inputs) && Object.isFrozen(result.outputs));
});

test("measurement error propagation excludes single readings and reports zero when no repeatability estimate exists", () => {
  const result = calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward, measurements_inputTex:"100", measurements_frontRollerRpm:"300;300"
  });
  assert.equal(result.measuredInputCount, 1);
  assert.equal(result.excludedSingleReadingCount, 1);
  assert.equal(result.outputs.theoreticalOutputTex.contributingInputCount, 1);
  const noRepeat = calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward, measurements_inputTex:"100"
  });
  assert.equal(noRepeat.measuredInputCount, 0);
  assert.equal(noRepeat.outputs.theoreticalOutputTex.combinedStandardUncertainty, 0);
  assert.equal(noRepeat.outputs.theoreticalOutputTex.relativePercent, 0);
});

test("measurement error propagation rejects absent or invalid measurement series", () => {
  assert.throws(() => calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), forward), /En az bir ölçüm serisi/);
  assert.throws(() => calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward, measurements_inputTex:"100;0"
  }));
});

test("measurement report renders first-order propagation and its independence caveat", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Ölçüm değişkenliğinin çıktılara hata yayılımı/);
  assert.match(source, /RSS/);
  assert.match(source, /Korelasyon matrisi girilirse kovaryans terimleri kullanılır/);
});


test("measurement error propagation incorporates supplied correlation covariance", () => {
  const engine = createRieterRingCalculationEngine();
  const raw = {
    ...forward, measurements_inputTex:"99;101", measurements_outputTex:"19;21"
  };
  const independent = calculateDraftingMeasurementErrorPropagation(engine, raw);
  const positive = calculateDraftingMeasurementErrorPropagation(engine, {
    ...raw, measurementCorrelations: JSON.stringify({ "inputTex|outputTex": 1 })
  });
  const negative = calculateDraftingMeasurementErrorPropagation(engine, {
    ...raw, measurementCorrelations: JSON.stringify({ "inputTex|outputTex": -1 })
  });
  assert.equal(positive.method, "FIRST_ORDER_COVARIANCE");
  assert.equal(independent.method, "RSS_FIRST_ORDER_INDEPENDENT");
  assert.ok(positive.outputs.linearDraft.combinedStandardUncertainty <
    independent.outputs.linearDraft.combinedStandardUncertainty);
  assert.ok(negative.outputs.linearDraft.combinedStandardUncertainty >
    independent.outputs.linearDraft.combinedStandardUncertainty);
  assert.equal(positive.correlationPairs["inputTex|outputTex"], 1);
  assert.ok(positive.outputs.linearDraft.covarianceAdjustmentPercent < 0);
  assert.ok(negative.outputs.linearDraft.covarianceAdjustmentPercent > 0);
  assert.ok(positive.outputs.linearDraft.independentStandardUncertainty > 0);
  assert.ok(Number.isFinite(positive.outputs.linearDraft.covarianceAdjustment));
});

test("measurement error propagation rejects invalid correlation coefficients and unknown pairs", () => {
  const engine = createRieterRingCalculationEngine();
  const raw = { ...forward, measurements_inputTex:"99;101", measurements_outputTex:"19;21" };
  assert.throws(() => calculateDraftingMeasurementErrorPropagation(engine, {
    ...raw, measurementCorrelations: '{"inputTex|outputTex":1.2}'
  }), /-1 ile \+1/);
  assert.throws(() => calculateDraftingMeasurementErrorPropagation(engine, {
    ...raw, measurementCorrelations: '{"inputTex|backRollerRpm":0.5}'
  }), /alan adlarıyla eşleşmelidir/);
  assert.throws(() => calculateDraftingMeasurementErrorPropagation(engine, {
    ...raw, measurementCorrelations: '{"inputTex|outputTex":0.2,"outputTex|inputTex":0.2}'
  }), /yalnızca bir yönde/);
});

test("measurement error propagation requires a positive-semidefinite correlation matrix", () => {
  const engine = createRieterRingCalculationEngine();
  const raw = {
    ...forward,
    measurements_inputTex:"99;101",
    measurements_outputTex:"19;21",
    measurements_frontRollerRpm:"299;301"
  };
  assert.throws(() => calculateDraftingMeasurementErrorPropagation(engine, {
    ...raw,
    measurementCorrelations: JSON.stringify({
      "inputTex|outputTex":0.9,
      "inputTex|frontRollerRpm":0.9,
      "outputTex|frontRollerRpm":-0.9
    })
  }), /pozitif yarı tanımlı/);
});

test("measurement report exposes optional correlation entry and method distinction", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /measurementCorrelations/);
  assert.match(source, /FIRST_ORDER_COVARIANCE/);
  assert.match(source, /Korelasyon matrisi girilirse kovaryans terimleri kullanılır/);
});


test("measurement error propagation adds deterministic symmetric 2n nonlinear comparison points", () => {
  const result = calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward,
    measurements_inputTex:"99;101",
    measurements_outputTex:"19;21",
    measurements_frontRollerRpm:"299;301"
  });
  assert.equal(result.nonlinearMethod, "SYMMETRIC_CUBATURE_2N");
  assert.equal(result.nonlinearPointCount, 6);
  for (const item of Object.values(result.nonlinearComparison)) {
    assert.equal(item.pointCount, 6);
    assert.ok(Number.isFinite(item.mean));
    assert.ok(Number.isFinite(item.standardDeviation));
    assert.ok(item.min <= item.max);
    assert.ok(item.standardDeviation >= 0);
  }
});

test("symmetric cubature matches first-order propagation for linear output relationships", () => {
  const result = calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward,
    measurements_inputTex:"99;101",
    measurements_outputTex:"19;21"
  });
  // theoreticalOutputTex is linear in inputTex while roller speeds remain fixed.
  const linear = result.nonlinearComparison.theoreticalOutputTex;
  assert.ok(Math.abs(linear.standardDeviation - linear.firstOrderStandardDeviation) < 1e-9);
});

test("symmetric cubature rejects points that leave the positive input domain", () => {
  assert.throws(() => calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward,
    measurements_inputTex:"1;1000"
  }), /pozitif girdi sınırını aşıyor/);
});

test("measurement report renders nonlinear cubature comparison and caveat", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Doğrusal olmayan kontrol – simetrik 2n noktası/);
  assert.match(source, /SYMMETRIC_CUBATURE_2N/);
  assert.match(source, /dağılımın tam simülasyonu veya mutlak üst\/alt sınır değildir/);
});


test("measurement error propagation reports finite multi-step derivative stability diagnostics", () => {
  const result = calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward,
    measurements_inputTex:"99;101",
    measurements_outputTex:"19;21",
    measurements_frontRollerRpm:"299;301"
  });
  assert.equal(result.derivativeStability.theoreticalOutputTex.relativeStepFactors.length, 5);
  for (const item of Object.values(result.derivativeStability)) {
    assert.ok(item.maxAdjacentChangePercent >= 0);
    assert.ok(Number.isFinite(item.maxAdjacentChangePercent));
  }
  for (const input of result.inputs) {
    for (const effect of Object.values(input.outputEffects)) {
      assert.equal(effect.derivativeSeries.length, 5);
      assert.ok(Number.isFinite(effect.derivative));
      assert.ok(Number.isFinite(effect.maxAdjacentChangePercent));
    }
  }
});

test("measurement report exposes derivative step stability diagnostics", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Sayısal türev adım kararlılığı/);
  assert.match(source, /derivativeStability/);
  assert.match(source, /evrensel kabul eşiği veya doğruluk garantisi değildir/);
});


test("measurement report displays independent and covariance contributions separately", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Bağımsız std\. bileşen/);
  assert.match(source, /Kovaryans düzeltmesi/);
  assert.match(source, /covarianceAdjustmentPercent/);
  assert.match(source, /pozitif değer artırıcı, negatif değer azaltıcı etkiyi gösterir/);
});


test("measurement series reports median MAD and flags extreme readings without changing raw statistics", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"100;101;99;100;1000"
  });
  const row = result.rows.find(item => item.key === "inputTex");
  assert.equal(row.median, 100);
  assert.equal(row.medianAbsoluteDeviation, 1);
  assert.deepEqual(row.outlierPositions, [5]);
  assert.equal(row.outlierCount, 1);
  assert.equal(row.outlierThreshold, 3.5);
  assert.equal(row.mean, 280);
  assert.equal(row.max, 1000);
  assert.equal(row.outlierScreeningStatus, "REVIEW_FLAGGED");
});

test("measurement series does not calculate modified z scores when MAD is zero", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"100;100;100;100;101"
  });
  const row = result.rows.find(item => item.key === "inputTex");
  assert.equal(row.median, 100);
  assert.equal(row.medianAbsoluteDeviation, 0);
  assert.equal(row.outlierScreeningStatus, "ZERO_MAD_UNRESOLVED");
  assert.deepEqual(row.outlierPositions, []);
  assert.deepEqual(row.modifiedZScores, [null, null, null, null, null]);
});

test("measurement series marks short samples as insufficient for outlier screening", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"100;1000"
  });
  const row = result.rows.find(item => item.key === "inputTex");
  assert.equal(row.outlierScreeningStatus, "INSUFFICIENT_READINGS");
  assert.deepEqual(row.outlierPositions, []);
});

test("measurement report exposes robust statistics and non-destructive screening explanation", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Medyan/);
  assert.match(source, /MAD/);
  assert.match(source, /modified z/);
  assert.match(source, /ölçümler silinmez, düzeltilmez/);
});


test("measurement series reports sequence trend slope and endpoint change", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"10;12;14;16"
  });
  const row = result.rows.find(item => item.key === "inputTex");
  assert.equal(row.sequenceTrend.available, true);
  assert.equal(row.sequenceTrend.slopePerReading, 2);
  assert.equal(row.sequenceTrend.intercept, 8);
  assert.equal(row.sequenceTrend.rSquared, 1);
  assert.equal(row.sequenceTrend.firstToLastChange, 6);
  assert.equal(row.sequenceTrend.firstToLastChangePercent, 60);
  assert.equal(row.sequenceTrend.direction, "INCREASING");
  assert.equal(row.mean, 13);
});

test("measurement series identifies decreasing and flat sequence trends", () => {
  const decreasing = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"16;14;12;10"
  }).rows.find(item => item.key === "inputTex");
  const flat = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"10;10;10"
  }).rows.find(item => item.key === "inputTex");
  assert.equal(decreasing.sequenceTrend.direction, "DECREASING");
  assert.equal(decreasing.sequenceTrend.slopePerReading, -2);
  assert.equal(flat.sequenceTrend.direction, "FLAT");
  assert.equal(flat.sequenceTrend.rSquared, 1);
  assert.equal(flat.sequenceTrend.firstToLastChange, 0);
});

test("measurement series leaves sequence trend unavailable for a single reading", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"10"
  }).rows.find(item => item.key === "inputTex");
  assert.equal(row.sequenceTrend.available, false);
  assert.equal(row.sequenceTrend.slopePerReading, null);
  assert.equal(row.sequenceTrend.direction, "INSUFFICIENT_READINGS");
});

test("measurement report exposes sequence trend as descriptive rather than causal", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Sıra trendi/);
  assert.match(source, /R²/);
  assert.match(source, /tek başına kanıt değildir/);
});


test("measurement series calculates three-reading moving averages and consecutive changes", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"10;12;15;18"
  }).rows.find(item => item.key === "inputTex");
  assert.deepEqual(row.sequenceDiagnostics.movingAverages, [
    { startPosition:1, endPosition:3, value: 37 / 3 },
    { startPosition:2, endPosition:4, value: 15 }
  ]);
  assert.equal(row.sequenceDiagnostics.latestMovingAverage, 15);
  assert.deepEqual(row.sequenceDiagnostics.consecutiveChanges.map(item => item.absoluteChange), [2,3,3]);
  assert.deepEqual(row.sequenceDiagnostics.consecutiveChanges.map(item => item.percentChange), [20,25,20]);
  assert.equal(row.sequenceDiagnostics.largestAbsoluteChange.fromPosition, 2);
  assert.equal(row.sequenceDiagnostics.largestAbsoluteChange.toPosition, 3);
  assert.equal(row.sequenceDiagnostics.largestAbsolutePercentChange.percentChange, 25);
});

test("measurement series reports moving average unavailable for fewer than three readings", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"10;12"
  }).rows.find(item => item.key === "inputTex");
  assert.equal(row.sequenceDiagnostics.latestMovingAverage, null);
  assert.deepEqual(row.sequenceDiagnostics.movingAverages, []);
  assert.equal(row.sequenceDiagnostics.consecutiveChanges.length, 1);
  assert.equal(row.sequenceDiagnostics.consecutiveChanges[0].absoluteChange, 2);
});

test("measurement series retains ordered rolling windows and zero-change percentages", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"10;10;10;10"
  }).rows.find(item => item.key === "inputTex");
  assert.deepEqual(row.sequenceDiagnostics.movingAverages.map(item => item.value), [10,10]);
  assert.deepEqual(row.sequenceDiagnostics.consecutiveChanges.map(item => item.percentChange), [0,0,0]);
  assert.equal(row.sequenceDiagnostics.largestAbsoluteChange.absoluteChange, 0);
});

test("measurement report explains moving average and adjacent changes", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /3'lü hareketli ortalama/);
  assert.match(source, /ardışık değişim değerleri/);
  assert.match(source, /[Hh]içbir ölçüm çıkarılmaz/);
});


test("measurement sequence trend reports lag-one autocorrelation for serial patterns", () => {
  const increasing = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;2;3;4;5"
  }).rows[0].sequenceTrend;
  assert.ok(Math.abs(increasing.lagOneAutocorrelation - 1) < 1e-12);
  const alternating = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;3;1;3;1"
  }).rows[0].sequenceTrend;
  assert.ok(alternating.lagOneAutocorrelation < -0.9);
  const constant = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"2;2;2;2"
  }).rows[0].sequenceTrend;
  assert.equal(constant.lagOneAutocorrelation, null);
});

test("lag-one autocorrelation is unavailable for short or constant adjacent sequences", () => {
  const two = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"100;101"
  }).rows[0].sequenceTrend;
  assert.equal(two.lagOneAutocorrelation, null);
  const three = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"100;101;103"
  }).rows[0].sequenceTrend;
  assert.ok(Number.isFinite(three.lagOneAutocorrelation));
});

test("measurement report explains lag-one autocorrelation limits", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Ardışık ilişki \(lag-1\)/);
  assert.match(source, /lagOneAutocorrelation/);
  assert.match(source, /istatistiksel anlamlılık, kontrol sınırı veya nedensellik kanıtı değildir/);
});


test("measurement sequence diagnostics calculate three-point rolling sample standard deviation", () => {
  const result = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;2;3;6"
  }).rows[0].sequenceDiagnostics;
  assert.equal(result.movingStandardDeviations.length, 2);
  assert.equal(result.movingStandardDeviations[0].value, 1);
  assert.ok(Math.abs(result.movingStandardDeviations[1].value - Math.sqrt(13 / 3)) < 1e-12);
  assert.equal(result.latestMovingStandardDeviation, result.movingStandardDeviations[1].value);
  assert.equal(result.largestMovingStandardDeviation.startPosition, 2);
  assert.equal(result.largestMovingStandardDeviation.endPosition, 4);
  assert.ok(Object.isFrozen(result.movingStandardDeviations));
});

test("rolling standard deviation remains unavailable below three readings and zero for constant windows", () => {
  const short = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;2"
  }).rows[0].sequenceDiagnostics;
  assert.deepEqual(short.movingStandardDeviations, []);
  assert.equal(short.latestMovingStandardDeviation, null);
  assert.equal(short.largestMovingStandardDeviation, null);
  const constant = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"5;5;5;5"
  }).rows[0].sequenceDiagnostics;
  assert.deepEqual(constant.movingStandardDeviations.map(item => item.value), [0, 0]);
  assert.equal(constant.largestMovingStandardDeviation.value, 0);
});

test("measurement report exposes rolling dispersion as a descriptive indicator", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /3'lü hareketli std\. sapma \(son\)/);
  assert.match(source, /latestMovingStandardDeviation/);
  assert.match(source, /yerel yayılımı gösterir/);
});


test("measurement series compares explicit subgroups without changing flattened statistics", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"10;12;14 | 20;22;24"
  }).rows[0];
  assert.equal(row.count, 6);
  assert.equal(row.mean, 17);
  assert.equal(row.subgroupAnalysis.available, true);
  assert.equal(row.subgroupAnalysis.subgroupCount, 2);
  assert.deepEqual(row.subgroupAnalysis.subgroups.map(group => group.mean), [12, 22]);
  assert.equal(row.subgroupAnalysis.subgroupMeanRange, 10);
  assert.ok(Math.abs(row.subgroupAnalysis.pooledWithinGroupStandardDeviation - 2) < 1e-12);
  assert.ok(Math.abs(row.subgroupAnalysis.subgroupMeanSampleStandardDeviation - Math.sqrt(50)) < 1e-12);
  assert.ok(Object.isFrozen(row.subgroupAnalysis.subgroups));
});

test("measurement subgroup comparison remains unavailable for legacy single-group input", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"10;12;14"
  }).rows[0];
  assert.equal(row.subgroupAnalysis.available, false);
  assert.equal(row.subgroupAnalysis.subgroupCount, 1);
  assert.equal(row.subgroupAnalysis.pooledWithinGroupStandardDeviation, null);
  assert.equal(row.count, 3);
  assert.equal(row.mean, 12);
});

test("measurement subgroup parser rejects empty groups and groups with fewer than two readings", () => {
  for (const value of ["10;11||20;21", "10;11|", "10;11|20", "10;;11|20;21"]) {
    assert.throws(() => calculateDraftingMeasurementSeries({
      ...forward, measurements_inputTex:value
    }));
  }
});

test("measurement report explains subgroup comparison and its descriptive limits", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Alt grup karşılaştırması/);
  assert.match(source, /birleştirilmiş grup içi standart sapma/);
  assert.match(source, /proses kararlılığı kararı değildir/);
});


test("subgroup variance decomposition closes total sum of squares into within and between components", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;2;3|4;5;6"
  }).rows[0];
  const v = row.subgroupAnalysis.varianceDecomposition;
  assert.equal(v.available, true);
  assert.equal(v.grandMean, 3.5);
  assert.equal(v.withinGroupSumSquares, 4);
  assert.equal(v.betweenGroupSumSquares, 13.5);
  assert.equal(v.totalGroupSumSquares, 17.5);
  assert.equal(v.withinDegreesOfFreedom, 4);
  assert.equal(v.betweenDegreesOfFreedom, 1);
  assert.equal(v.withinMeanSquare, 1);
  assert.equal(v.betweenMeanSquare, 13.5);
  assert.equal(v.descriptiveFisherRatio, 13.5);
  assert.ok(Math.abs(v.sumSquaresClosureDifference) < 1e-12);
  assert.ok(Object.isFrozen(v));
});

test("subgroup variance decomposition does not invent a ratio when within-group variance is zero", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"2;2;2|4;4;4"
  }).rows[0];
  const v = row.subgroupAnalysis.varianceDecomposition;
  assert.equal(v.withinGroupSumSquares, 0);
  assert.equal(v.betweenGroupSumSquares, 6);
  assert.equal(v.descriptiveFisherRatio, null);
  assert.ok(Math.abs(v.sumSquaresClosureDifference) < 1e-12);
});

test("single-group measurement data has no between-group variance comparison", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;2;3"
  }).rows[0];
  const v = row.subgroupAnalysis.varianceDecomposition;
  assert.equal(v.available, false);
  assert.equal(v.betweenDegreesOfFreedom, 0);
  assert.equal(v.descriptiveFisherRatio, null);
});

test("measurement report labels subgroup F ratio as descriptive rather than inferential", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Grup içi \/ gruplar arası KT/);
  assert.match(source, /Betimsel F oranı/);
  assert.match(source, /hipotez testi\/p-değeri/);
});


test("unequal subgroup sizes use frequency-weighted subgroup mean dispersion", () => {
  const row = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;2|3;4;5|7;8;9;10"
  }).rows[0];
  const analysis = row.subgroupAnalysis;
  assert.equal(analysis.subgroupCount, 3);
  const groups = analysis.subgroups;
  const totalCount = groups.reduce((sum, group) => sum + group.count, 0);
  const weightedMean = groups.reduce((sum, group) => sum + group.count * group.mean, 0) / totalCount;
  const expectedDenominator = totalCount - groups.reduce((sum, group) => sum + group.count ** 2, 0) / totalCount;
  const expectedVariance = groups.reduce((sum, group) => sum + group.count * (group.mean - weightedMean) ** 2, 0) / expectedDenominator;
  assert.ok(Math.abs(analysis.varianceDecomposition.grandMean - weightedMean) < 1e-12);
  assert.ok(Math.abs(analysis.weightedSubgroupMeanVarianceDenominator - expectedDenominator) < 1e-12);
  assert.ok(Math.abs(analysis.weightedSubgroupMeanSampleStandardDeviation - Math.sqrt(expectedVariance)) < 1e-12);
  assert.notEqual(analysis.weightedSubgroupMeanSampleStandardDeviation, analysis.subgroupMeanSampleStandardDeviation);
});

test("equal subgroup sizes preserve equal-weight subgroup mean sample deviation", () => {
  const analysis = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;2|4;5"
  }).rows[0].subgroupAnalysis;
  assert.ok(Math.abs(
    analysis.weightedSubgroupMeanSampleStandardDeviation - analysis.subgroupMeanSampleStandardDeviation
  ) < 1e-12);
});

test("weighted subgroup mean dispersion is unavailable for a single subgroup", () => {
  const analysis = calculateDraftingMeasurementSeries({
    ...forward, measurements_inputTex:"1;2;3"
  }).rows[0].subgroupAnalysis;
  assert.equal(analysis.weightedSubgroupMeanSampleStandardDeviation, null);
  assert.equal(analysis.weightedSubgroupMeanVarianceDenominator, 0);
});

test("measurement report explains frequency-weighted subgroup dispersion", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Ağırlıklı grup ort\. std\. sapma/);
  assert.match(source, /grup büyüklüklerini frekans ağırlığı olarak kullanır/);
});

test("measurement error propagation covers break/main drafts and all roller surface speeds", () => {
  const result = calculateDraftingMeasurementErrorPropagation(createRieterRingCalculationEngine(), {
    ...forward,
    measurements_inputTex:"99;101",
    measurements_frontRollerDiameterMm:"27.9;28.1",
    measurements_frontRollerRpm:"299;301",
    measurements_middleRollerDiameterMm:"27.9;28.1",
    measurements_middleRollerRpm:"99;101",
    measurements_backRollerDiameterMm:"27.9;28.1",
    measurements_backRollerRpm:"49;51"
  });
  const expected = [
    "breakDraft", "mainDraft", "totalDraft", "linearDraft",
    "frontRollerSurfaceSpeed", "middleRollerSurfaceSpeed", "backRollerSurfaceSpeed",
    "theoreticalOutputTex", "inputMassFlowKgPerHourPerEnd", "outputMassFlowKgPerHourPerEnd"
  ];
  assert.deepEqual(Object.keys(result.outputs), expected);
  for (const key of expected) {
    const output = result.outputs[key];
    assert.ok(Number.isFinite(output.nominal), key + " nominal");
    assert.ok(Number.isFinite(output.combinedStandardUncertainty), key + " standard uncertainty");
    assert.ok(Number.isFinite(output.relativePercent), key + " relative effect");
    assert.ok(Number.isFinite(result.nonlinearComparison[key].standardDeviation), key + " nonlinear comparison");
    assert.equal(result.derivativeStability[key].relativeStepFactors.length, 5);
  }
  assert.ok(result.outputs.breakDraft.combinedStandardUncertainty > 0);
  assert.ok(result.outputs.mainDraft.combinedStandardUncertainty > 0);
  assert.ok(result.outputs.middleRollerSurfaceSpeed.combinedStandardUncertainty > 0);
});

test("measurement propagation report labels zone drafts and roller surface speeds", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/drafting-screen.js", import.meta.url), "utf8");
  assert.match(source, /Koparma çekimi/);
  assert.match(source, /Ana çekim/);
  assert.match(source, /Ön silindir çevresel hızı/);
  assert.match(source, /Orta silindir çevresel hızı/);
  assert.match(source, /Arka silindir çevresel hızı/);
});
