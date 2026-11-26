import { clearCalculationHistory, getCalculationHistoryStorage, getCalculationHistoryStorageStatus, readCalculationHistory, saveCalculationHistory } from "../core/calculation-history.js";
import { renderCalculationTraceList } from "./calculation-trace.js";
import { positiveNumber } from "../core/validators.js";

const nf = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 4 });
const fmt = value => nf.format(value);
const medianOf = values => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const calculateSequenceDiagnostics = values => {
  const windowSize = 3;
  const movingAverages = values.length < windowSize ? [] :
    values.slice(windowSize - 1).map((_, index) => {
      const startIndex = index;
      const window = values.slice(startIndex, startIndex + windowSize);
      return Object.freeze({
        startPosition: startIndex + 1,
        endPosition: startIndex + windowSize,
        value: window.reduce((sum, value) => sum + value, 0) / windowSize
      });
    });
  const movingStandardDeviations = values.length < windowSize ? [] :
    values.slice(windowSize - 1).map((_, index) => {
      const startIndex = index;
      const window = values.slice(startIndex, startIndex + windowSize);
      const mean = window.reduce((sum, value) => sum + value, 0) / windowSize;
      const sumSquares = window.reduce((sum, value) => sum + (value - mean) ** 2, 0);
      const standardDeviation = Math.sqrt(sumSquares / (windowSize - 1));
      if (!Number.isFinite(standardDeviation)) throw new Error("Hareketli standart sapma sonlu bir aralıkta hesaplanamadı.");
      return Object.freeze({
        startPosition: startIndex + 1,
        endPosition: startIndex + windowSize,
        value: standardDeviation
      });
    });
  const largestMovingStandardDeviation = movingStandardDeviations.reduce((largest, item) =>
    largest === null || item.value > largest.value ? item : largest, null);
  const consecutiveChanges = values.slice(1).map((value, index) => {
    const previous = values[index];
    const absoluteChange = value - previous;
    const percentChange = absoluteChange / previous * 100;
    if (![absoluteChange, percentChange].every(Number.isFinite)) {
      throw new Error("Ardışık ölçüm değişimi sonlu bir aralıkta hesaplanamadı.");
    }
    return Object.freeze({
      fromPosition: index + 1, toPosition: index + 2,
      previousValue: previous, value, absoluteChange, percentChange
    });
  });
  const largestAbsoluteChange = consecutiveChanges.reduce((largest, item) =>
    largest === null || Math.abs(item.absoluteChange) > Math.abs(largest.absoluteChange) ? item : largest, null);
  const largestAbsolutePercentChange = consecutiveChanges.reduce((largest, item) =>
    largest === null || Math.abs(item.percentChange) > Math.abs(largest.percentChange) ? item : largest, null);
  return Object.freeze({
    windowSize, movingAverages: Object.freeze(movingAverages),
    movingStandardDeviations: Object.freeze(movingStandardDeviations),
    consecutiveChanges: Object.freeze(consecutiveChanges),
    latestMovingAverage: movingAverages.length ? movingAverages[movingAverages.length - 1].value : null,
    latestMovingStandardDeviation: movingStandardDeviations.length ? movingStandardDeviations[movingStandardDeviations.length - 1].value : null,
    largestMovingStandardDeviation,
    largestAbsoluteChange, largestAbsolutePercentChange
  });
};
const calculateSequenceTrend = values => {
  if (values.length < 2) return Object.freeze({ available: false, slopePerReading: null, intercept: null, rSquared: null, firstToLastChange: null, firstToLastChangePercent: null, lagOneAutocorrelation: null, direction: "INSUFFICIENT_READINGS" });
  const n = values.length, meanX = (n + 1) / 2, meanY = values.reduce((sum, value) => sum + value, 0) / n;
  let covariance = 0, sumSquaresX = 0, sumSquaresY = 0;
  values.forEach((value, index) => { const dx = index + 1 - meanX, dy = value - meanY; covariance += dx * dy; sumSquaresX += dx * dx; sumSquaresY += dy * dy; });
  const slopePerReading = covariance / sumSquaresX, intercept = meanY - slopePerReading * meanX;
  const rSquared = sumSquaresY === 0 ? 1 : Math.max(0, Math.min(1, covariance * covariance / (sumSquaresX * sumSquaresY)));
  let lagOneAutocorrelation = null;
  if (n >= 3) {
    const previous = values.slice(0, -1), next = values.slice(1);
    const previousMean = previous.reduce((sum, value) => sum + value, 0) / previous.length;
    const nextMean = next.reduce((sum, value) => sum + value, 0) / next.length;
    let lagCovariance = 0, previousSquares = 0, nextSquares = 0;
    previous.forEach((value, index) => {
      const a = value - previousMean, b = next[index] - nextMean;
      lagCovariance += a * b; previousSquares += a * a; nextSquares += b * b;
    });
    if (previousSquares > 0 && nextSquares > 0) {
      lagOneAutocorrelation = lagCovariance / Math.sqrt(previousSquares * nextSquares);
      if (!Number.isFinite(lagOneAutocorrelation)) throw new Error("Ölçüm ardışık ilişki katsayısı sonlu bir aralıkta hesaplanamadı.");
      lagOneAutocorrelation = Math.max(-1, Math.min(1, lagOneAutocorrelation));
    }
  }
  const firstToLastChange = values[n - 1] - values[0], firstToLastChangePercent = firstToLastChange / values[0] * 100;
  if (![slopePerReading, intercept, rSquared, firstToLastChange, firstToLastChangePercent].every(Number.isFinite)) throw new Error("Ölçüm sırası trend analizi sonlu bir aralıkta hesaplanamadı.");
  return Object.freeze({ available: true, slopePerReading, intercept, rSquared, firstToLastChange, firstToLastChangePercent, lagOneAutocorrelation, direction: slopePerReading > 0 ? "INCREASING" : slopePerReading < 0 ? "DECREASING" : "FLAT" });
};
const safe = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

function parsePositiveInputs(raw, keys) {
  const values = {};
  for (const key of keys) {
    values[key] = positiveNumber(raw[key], key);
  }
  return values;
}

export function calculateDraftingResults(engine, raw) {
  const values = parsePositiveInputs(raw, ["inputTex", "outputTex", "frontRollerDiameterMm", "frontRollerRpm", "middleRollerDiameterMm", "middleRollerRpm", "backRollerDiameterMm", "backRollerRpm"]);
  const zoneInputs = {
    frontRollerDiameterMm: values.frontRollerDiameterMm, frontRollerRpm: values.frontRollerRpm,
    middleRollerDiameterMm: values.middleRollerDiameterMm, middleRollerRpm: values.middleRollerRpm,
    backRollerDiameterMm: values.backRollerDiameterMm, backRollerRpm: values.backRollerRpm
  };
  const traces = [
    engine.run("ring.draft.from-linear-density", { inputTex: values.inputTex, outputTex: values.outputTex }),
    engine.run("ring.draft.break-from-roller-speeds", zoneInputs),
    engine.run("ring.draft.main-from-roller-speeds", zoneInputs),
    engine.run("ring.draft.total-from-three-roller-speeds", zoneInputs),
    engine.run("ring.roller.surface-speed", { diameterMm: values.frontRollerDiameterMm, rpm: values.frontRollerRpm }),
    engine.run("ring.roller.surface-speed", { diameterMm: values.middleRollerDiameterMm, rpm: values.middleRollerRpm }),
    engine.run("ring.roller.surface-speed", { diameterMm: values.backRollerDiameterMm, rpm: values.backRollerRpm })
  ];
  const [linear, breakDraft, mainDraft, totalDraft, frontSpeed, middleSpeed, backSpeed] = traces.map(trace => trace.value);
  const requiredInput = engine.run("ring.draft.required-input-tex", { outputTex: values.outputTex, targetDraft: totalDraft });
  traces.push(requiredInput);
  return Object.freeze({
    values: Object.freeze(values), linear, breakDraft, mainDraft, totalDraft,
    frontSpeed, middleSpeed, backSpeed, requiredInputTex: requiredInput.value,
    difference: (totalDraft - linear) / linear * 100,
    requiredInputTexDifference: requiredInput.value - values.inputTex,
    zoneProductDifference: breakDraft * mainDraft - totalDraft,
    theoreticalOutputTex: values.inputTex / totalDraft,
    inputMassFlowKgPerHourPerEnd: values.inputTex * backSpeed * 60 / 1000000,
    outputMassFlowKgPerHourPerEnd: values.outputTex * frontSpeed * 60 / 1000000,
    massFlowDifferenceKgPerHourPerEnd: (values.outputTex * frontSpeed - values.inputTex * backSpeed) * 60 / 1000000,
    massFlowDifferencePercent: ((values.outputTex * frontSpeed - values.inputTex * backSpeed) / (values.inputTex * backSpeed)) * 100,
    traces: Object.freeze(traces)
  });
}

export function calculateReverseDraftingResults(engine, raw) {
  const inputs = parsePositiveInputs(raw, ["targetTotalDraft", "targetBreakDraft", "frontRollerDiameterMm", "middleRollerDiameterMm", "backRollerDiameterMm", "backRollerRpm"]);
  if (inputs.targetBreakDraft >= inputs.targetTotalDraft) throw new Error("Hedef koparma çekimi, hedef toplam çekimden küçük olmalıdır.");
  const traces = [
    engine.run("ring.draft.reverse-middle-rpm", inputs),
    engine.run("ring.draft.reverse-front-rpm", inputs),
    engine.run("ring.draft.reverse-main-ratio", inputs),
    engine.run("ring.roller.surface-speed", { diameterMm: inputs.backRollerDiameterMm, rpm: inputs.backRollerRpm })
  ];
  const middleRpm = traces[0].value;
  const frontRpm = traces[1].value;
  const mainDraft = traces[2].value;
  const middleSpeed = engine.run("ring.roller.surface-speed", { diameterMm: inputs.middleRollerDiameterMm, rpm: middleRpm });
  const frontSpeed = engine.run("ring.roller.surface-speed", { diameterMm: inputs.frontRollerDiameterMm, rpm: frontRpm });
  traces.push(middleSpeed, frontSpeed);
  const roundTripInputs = {
    frontRollerDiameterMm: inputs.frontRollerDiameterMm, frontRollerRpm: frontRpm,
    middleRollerDiameterMm: inputs.middleRollerDiameterMm, middleRollerRpm: middleRpm,
    backRollerDiameterMm: inputs.backRollerDiameterMm, backRollerRpm: inputs.backRollerRpm
  };
  const roundTripBreak = engine.run("ring.draft.break-from-roller-speeds", roundTripInputs);
  const roundTripMain = engine.run("ring.draft.main-from-roller-speeds", roundTripInputs);
  const roundTripTotal = engine.run("ring.draft.total-from-three-roller-speeds", roundTripInputs);
  traces.push(roundTripBreak, roundTripMain, roundTripTotal);
  return Object.freeze({
    inputs: Object.freeze(inputs), middleRpm, frontRpm, mainDraft,
    backSpeed: traces[3].value, middleSpeed: middleSpeed.value, frontSpeed: frontSpeed.value,
    roundTripBreakDraft: roundTripBreak.value, roundTripMainDraft: roundTripMain.value,
    roundTripTotalDraft: roundTripTotal.value,
    roundTripTotalDifference: roundTripTotal.value - inputs.targetTotalDraft,
    roundTripBreakDifference: roundTripBreak.value - inputs.targetBreakDraft,
    traces: Object.freeze(traces)
  });
}

const MEASUREMENT_FIELDS = Object.freeze([
  ["inputTex", "Giriş fitil tex", "tex"], ["outputTex", "Çıkış tex", "tex"],
  ["frontRollerDiameterMm", "Ön silindir çapı", "mm"], ["frontRollerRpm", "Ön silindir devri", "dev/dak"],
  ["middleRollerDiameterMm", "Orta silindir çapı", "mm"], ["middleRollerRpm", "Orta silindir devri", "dev/dak"],
  ["backRollerDiameterMm", "Arka silindir çapı", "mm"], ["backRollerRpm", "Arka silindir devri", "dev/dak"]
]);

export function calculateDraftingMeasurementSeries(raw) {
  const nominal = parsePositiveInputs(raw, MEASUREMENT_FIELDS.map(([key]) => key));
  const uncertaintyKeys = ["texUncertaintyPercent", "diameterUncertaintyPercent", "rpmUncertaintyPercent"];
  const hasUncertainty = uncertaintyKeys.some(key => String(raw[key] ?? "").trim() !== "");
  let uncertainty = null;
  if (hasUncertainty) {
    const readBound = (key, label) => {
      const source = String(raw[key] ?? "").trim();
      if (!source) throw new Error(label + " girilmelidir.");
      const value = Number(source.replace(",", "."));
      if (!Number.isFinite(value) || value < 0 || value >= 100) throw new Error(label + " 0 ile 100 arasında olmalıdır (100 hariç).");
      return value;
    };
    uncertainty = Object.freeze({
      texPercent: readBound("texUncertaintyPercent", "Tex belirsizliği"),
      diameterPercent: readBound("diameterUncertaintyPercent", "Çap belirsizliği"),
      rpmPercent: readBound("rpmUncertaintyPercent", "Devir belirsizliği")
    });
  }
  const rows = [];
  for (const [key, label, unit] of MEASUREMENT_FIELDS) {
    const source = String(raw[`measurements_${key}`] ?? "").trim();
    if (!source) continue;
    const subgroupTokens = source.split("|");
    if (subgroupTokens.some(group => !group.trim())) throw new Error(label + " ölçüm alt grubunda boş bölüm var; alt grupları | ile ayırın.");
    const subgroups = subgroupTokens.map((group, groupIndex) => {
      const tokens = group.split(";");
      if (tokens.some(token => !token.trim())) throw new Error(label + " alt grup " + (groupIndex + 1) + " içinde boş ölçüm var; değerleri noktalı virgülle ayırın.");
      if (subgroupTokens.length > 1 && tokens.length < 2) throw new Error(label + " alt grup " + (groupIndex + 1) + " için en az iki ölçüm gereklidir.");
      return tokens.map((token, index) => positiveNumber(token, label + " alt grup " + (groupIndex + 1) + " ölçüm " + (index + 1)));
    });
    const values = subgroups.flat();
    const subgroupSummaries = subgroups.map((groupValues, index) => {
      const groupMean = groupValues.reduce((sum, value) => sum + value, 0) / groupValues.length;
      const groupVariance = groupValues.length > 1
        ? groupValues.reduce((sum, value) => sum + (value - groupMean) ** 2, 0) / (groupValues.length - 1) : null;
      const groupSd = groupVariance === null ? null : Math.sqrt(groupVariance);
      return Object.freeze({
        subgroup: index + 1, count: groupValues.length, mean: groupMean,
        min: Math.min(...groupValues), max: Math.max(...groupValues),
        sampleStandardDeviation: groupSd,
        coefficientOfVariationPercent: groupSd === null ? null : groupSd / groupMean * 100
      });
    });
    const subgroupMeans = subgroupSummaries.map(group => group.mean);
    const subgroupMeanRange = subgroupSummaries.length > 1
      ? Math.max(...subgroupMeans) - Math.min(...subgroupMeans) : null;
    const pooledWithinVariance = subgroupSummaries.length > 1
      ? subgroupSummaries.reduce((sum, group) => sum + (group.count - 1) * group.sampleStandardDeviation ** 2, 0) /
        subgroupSummaries.reduce((sum, group) => sum + group.count - 1, 0) : null;
    const subgroupMeanSampleStandardDeviation = subgroupMeans.length > 1
      ? Math.sqrt(subgroupMeans.reduce((sum, value) => sum + (value - subgroupMeans.reduce((a, b) => a + b, 0) / subgroupMeans.length) ** 2, 0) / (subgroupMeans.length - 1))
      : null;
    const subgroupGrandMean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const weightedSubgroupMeanDenominator = values.length -
      subgroupSummaries.reduce((sum, group) => sum + group.count ** 2, 0) / values.length;
    const weightedSubgroupMeanVariance = subgroupSummaries.length > 1 && weightedSubgroupMeanDenominator > 0
      ? subgroupSummaries.reduce((sum, group) => sum + group.count * (group.mean - subgroupGrandMean) ** 2, 0) /
        weightedSubgroupMeanDenominator : null;
    const weightedSubgroupMeanSampleStandardDeviation = weightedSubgroupMeanVariance === null
      ? null : Math.sqrt(weightedSubgroupMeanVariance);
    const withinGroupSumSquares = subgroups.reduce((sum, groupValues, index) =>
      sum + groupValues.reduce((groupSum, value) => groupSum + (value - subgroupSummaries[index].mean) ** 2, 0), 0);
    const betweenGroupSumSquares = subgroupSummaries.reduce((sum, group) =>
      sum + group.count * (group.mean - subgroupGrandMean) ** 2, 0);
    const totalGroupSumSquares = values.reduce((sum, value) => sum + (value - subgroupGrandMean) ** 2, 0);
    const varianceDecompositionTolerance = 1e-10 * Math.max(1, totalGroupSumSquares);
    if (Math.abs(totalGroupSumSquares - withinGroupSumSquares - betweenGroupSumSquares) > varianceDecompositionTolerance) {
      throw new Error(label + " alt grup varyans ayrıştırması sayısal tutarlılık kontrolünü geçemedi.");
    }
    const withinDegreesOfFreedom = values.length - subgroupSummaries.length;
    const betweenDegreesOfFreedom = subgroupSummaries.length - 1;
    const withinMeanSquare = withinDegreesOfFreedom > 0 ? withinGroupSumSquares / withinDegreesOfFreedom : null;
    const betweenMeanSquare = betweenDegreesOfFreedom > 0 ? betweenGroupSumSquares / betweenDegreesOfFreedom : null;
    const descriptiveFisherRatio = withinMeanSquare > 0 && betweenMeanSquare !== null
      ? betweenMeanSquare / withinMeanSquare : null;
    const subgroupAnalysis = Object.freeze({
      available: subgroupSummaries.length > 1, subgroupCount: subgroupSummaries.length,
      subgroups: Object.freeze(subgroupSummaries),
      subgroupMeanRange,
      subgroupMeanRangePercent: subgroupMeanRange === null ? null : subgroupMeanRange /
        (values.reduce((sum, value) => sum + value, 0) / values.length) * 100,
      pooledWithinGroupStandardDeviation: pooledWithinVariance === null ? null : Math.sqrt(pooledWithinVariance),
      subgroupMeanSampleStandardDeviation,
      weightedSubgroupMeanSampleStandardDeviation,
      weightedSubgroupMeanVarianceDenominator: weightedSubgroupMeanDenominator,
      varianceDecomposition: Object.freeze({
        available: subgroupSummaries.length > 1,
        grandMean: subgroupGrandMean,
        withinGroupSumSquares, betweenGroupSumSquares, totalGroupSumSquares,
        withinDegreesOfFreedom, betweenDegreesOfFreedom,
        withinMeanSquare, betweenMeanSquare, descriptiveFisherRatio,
        sumSquaresClosureDifference: totalGroupSumSquares - withinGroupSumSquares - betweenGroupSumSquares
      })
    });
    let mean = 0;
    let sumSquares = 0;
    values.forEach((value, index) => {
      const delta = value - mean;
      mean += delta / (index + 1);
      sumSquares += delta * (value - mean);
    });
    const min = Math.min(...values), max = Math.max(...values);
    const median = medianOf(values);
    const absoluteDeviations = values.map(value => Math.abs(value - median));
    const medianAbsoluteDeviation = medianOf(absoluteDeviations);
    const modifiedZScores = medianAbsoluteDeviation === 0
      ? values.map(() => null)
      : values.map(value => 0.6744897501960817 * (value - median) / medianAbsoluteDeviation);
    const outlierThreshold = 3.5;
    const outlierPositions = medianAbsoluteDeviation === 0 ? [] :
      modifiedZScores.flatMap((score, index) => Math.abs(score) > outlierThreshold ? [index + 1] : []);
    const sequenceTrend = calculateSequenceTrend(values);
    const sequenceDiagnostics = calculateSequenceDiagnostics(values);
    const sampleStandardDeviation = values.length > 1 ? Math.sqrt(sumSquares / (values.length - 1)) : null;
    const coefficientOfVariationPercent = sampleStandardDeviation === null ? null : sampleStandardDeviation / mean * 100;
    const bias = mean - nominal[key], biasPercent = bias / nominal[key] * 100;
    if (![mean, min, max, median, medianAbsoluteDeviation, bias, biasPercent, sumSquares, max - min].every(Number.isFinite) ||
        modifiedZScores.some(score => score !== null && !Number.isFinite(score)) ||
        (sampleStandardDeviation !== null && !Number.isFinite(sampleStandardDeviation)) ||
        (coefficientOfVariationPercent !== null && !Number.isFinite(coefficientOfVariationPercent))) {
      throw new Error(label + " ölçüm istatistikleri sonlu bir aralıkta hesaplanamadı.");
    }
    const uncertaintyPercent = uncertainty === null ? null :
      (key === "inputTex" || key === "outputTex" ? uncertainty.texPercent :
        key.endsWith("DiameterMm") ? uncertainty.diameterPercent : uncertainty.rpmPercent);
    const repeatabilityToBoundRatio = sampleStandardDeviation === null || uncertaintyPercent === null || uncertaintyPercent === 0
      ? null : coefficientOfVariationPercent / uncertaintyPercent;
    const nominalBiasToBoundRatio = uncertaintyPercent === null || uncertaintyPercent === 0
      ? null : Math.abs(biasPercent) / uncertaintyPercent;
    if ((repeatabilityToBoundRatio !== null && !Number.isFinite(repeatabilityToBoundRatio)) ||
        (nominalBiasToBoundRatio !== null && !Number.isFinite(nominalBiasToBoundRatio))) {
      throw new Error(label + " belirsizlik karşılaştırması sonlu bir aralıkta hesaplanamadı.");
    }
    rows.push(Object.freeze({ key, label, unit, count: values.length, mean, median, min, max, range: max - min,
      medianAbsoluteDeviation, modifiedZScores: Object.freeze(modifiedZScores), outlierThreshold,
      outlierPositions: Object.freeze(outlierPositions), outlierCount: outlierPositions.length,
      outlierScreeningStatus: values.length < 3 ? "INSUFFICIENT_READINGS" :
        medianAbsoluteDeviation === 0 ? "ZERO_MAD_UNRESOLVED" :
          outlierPositions.length ? "REVIEW_FLAGGED" : "NO_FLAGGED_VALUES",
      sequenceTrend, sequenceDiagnostics, subgroupAnalysis, sampleStandardDeviation, coefficientOfVariationPercent, nominal: nominal[key], bias, biasPercent,
      uncertaintyPercent, repeatabilityToBoundRatio, nominalBiasToBoundRatio }));
  }
  if (!rows.length) throw new Error("En az bir ölçüm serisi girin.");
  return Object.freeze({ rows: Object.freeze(rows), measuredFieldCount: rows.length, uncertainty });
}

export function calculateDraftingMeasurementCrossValidation(engine, raw) {
  const measurements = calculateDraftingMeasurementSeries(raw);
  const sensitivity = calculateDraftingSensitivity(engine, raw);
  const keys = MEASUREMENT_FIELDS.map(([key]) => key);
  const nominal = parsePositiveInputs(raw, keys);
  const uncertaintyFor = key => key === "inputTex" || key === "outputTex"
    ? sensitivity.uncertainty.texPercent / 100
    : key.endsWith("DiameterMm") ? sensitivity.uncertainty.diameterPercent / 100
      : sensitivity.uncertainty.rpmPercent / 100;
  const measuredByKey = Object.fromEntries(measurements.rows.map(row => [row.key, row]));
  const intervals = {};
  const fieldComparisons = keys.map(key => {
    const u = uncertaintyFor(key);
    const declared = { min: nominal[key] * (1 - u), max: nominal[key] * (1 + u) };
    const measured = measuredByKey[key];
    const observed = measured ? { min: measured.min, max: measured.max } : null;
    intervals[key] = observed || declared;
    return Object.freeze({
      key, nominal: nominal[key], declaredMin: declared.min, declaredMax: declared.max,
      measuredMin: observed?.min ?? null, measuredMax: observed?.max ?? null,
      measuredCount: measured?.count ?? 0,
      extendsDeclaredRange: observed ? observed.min < declared.min || observed.max > declared.max : null,
      lowerExtension: observed ? Math.max(0, declared.min - observed.min) : null,
      upperExtension: observed ? Math.max(0, observed.max - declared.max) : null
    });
  });
  const evaluate = sample => {
    const totalDraft = engine.run("ring.draft.total-from-three-roller-speeds", {
      frontRollerDiameterMm: sample.frontRollerDiameterMm, frontRollerRpm: sample.frontRollerRpm,
      middleRollerDiameterMm: sample.middleRollerDiameterMm, middleRollerRpm: sample.middleRollerRpm,
      backRollerDiameterMm: sample.backRollerDiameterMm, backRollerRpm: sample.backRollerRpm
    }).value;
    const frontSpeed = engine.run("ring.roller.surface-speed", {
      diameterMm: sample.frontRollerDiameterMm, rpm: sample.frontRollerRpm
    }).value;
    const backSpeed = engine.run("ring.roller.surface-speed", {
      diameterMm: sample.backRollerDiameterMm, rpm: sample.backRollerRpm
    }).value;
    return {
      totalDraft,
      theoreticalOutputTex: sample.inputTex / totalDraft,
      linearDraft: sample.inputTex / sample.outputTex,
      inputMassFlowKgPerHourPerEnd: sample.inputTex * backSpeed * 60 / 1000000,
      outputMassFlowKgPerHourPerEnd: sample.outputTex * frontSpeed * 60 / 1000000
    };
  };
  const ranges = {};
  for (let mask = 0; mask < 256; mask += 1) {
    const sample = {};
    keys.forEach((key, index) => {
      const interval = intervals[key];
      sample[key] = (mask & (1 << index)) ? interval.max : interval.min;
    });
    const output = evaluate(sample);
    for (const [key, value] of Object.entries(output)) {
      if (!Number.isFinite(value) || value <= 0) throw new Error("Ölçüm zarfı hesaplaması sonlu ve pozitif sonuç üretmedi.");
      if (!ranges[key]) ranges[key] = { min: value, max: value };
      else {
        ranges[key].min = Math.min(ranges[key].min, value);
        ranges[key].max = Math.max(ranges[key].max, value);
      }
    }
  }
  const declaredMetricRanges = sensitivity.ranges;
  const comparisons = Object.fromEntries(Object.entries(ranges).map(([key, range]) => {
    const declared = declaredMetricRanges[key];
    return [key, Object.freeze({
      min: range.min, max: range.max, span: range.max - range.min,
      declaredMin: declared.min, declaredMax: declared.max,
      expandsDeclaredRange: range.min < declared.min || range.max > declared.max,
      lowerExtension: Math.max(0, declared.min - range.min),
      upperExtension: Math.max(0, range.max - declared.max)
    })];
  }));
  return Object.freeze({
    cornerEvaluations: 256,
    measuredFieldCount: measurements.measuredFieldCount,
    fieldComparisons: Object.freeze(fieldComparisons),
    outputComparisons: Object.freeze(comparisons)
  });
}


export function calculateDraftingMeasurementErrorPropagation(engine, raw) {
  const measurements = calculateDraftingMeasurementSeries(raw);
  const base = parsePositiveInputs(raw, MEASUREMENT_FIELDS.map(([key]) => key));
  const measured = Object.fromEntries(measurements.rows.map(row => [row.key, row]));
  const eligible = measurements.rows.filter(row => row.sampleStandardDeviation !== null);
  let supplied = {};
  const matrixSource = String(raw.measurementCorrelations ?? "").trim();
  if (matrixSource) {
    try { supplied = JSON.parse(matrixSource); }
    catch { throw new Error("Korelasyon matrisi geçerli JSON biçiminde olmalıdır."); }
    if (!supplied || typeof supplied !== "object" || Array.isArray(supplied)) {
      throw new Error("Korelasyon verisi anahtar-değer nesnesi olmalıdır.");
    }
  }
  const correlations = {};
  const matrix = eligible.map((row, i) => eligible.map((other, j) => {
    if (i === j) return 1;
    const forwardKey = row.key + "|" + other.key;
    const reverseKey = other.key + "|" + row.key;
    const hasForward = Object.hasOwn(supplied, forwardKey);
    const hasReverse = Object.hasOwn(supplied, reverseKey);
    if (hasForward && hasReverse) throw new Error("Aynı girdi çifti için korelasyonu yalnızca bir yönde girin.");
    const source = hasForward ? supplied[forwardKey] : hasReverse ? supplied[reverseKey] : 0;
    if (typeof source !== "number" || !Number.isFinite(source) || source < -1 || source > 1) {
      throw new Error("Korelasyon katsayıları -1 ile +1 arasında sayısal değer olmalıdır.");
    }
    correlations[forwardKey] = source;
    return source;
  }));
  for (const key of Object.keys(supplied)) {
    const parts = key.split("|");
    if (parts.length !== 2 || parts[0] === parts[1] ||
        !eligible.some(row => row.key === parts[0]) || !eligible.some(row => row.key === parts[1])) {
      throw new Error("Korelasyon anahtarları en az iki tekrarlı ölçüm serisinin alan adlarıyla eşleşmelidir.");
    }
  }
  // Positive-semidefinite check using a tolerant Cholesky factorization.
  const lower = matrix.map(row => row.map(() => 0));
  const tolerance = 1e-10;
  for (let i = 0; i < matrix.length; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let value = matrix[i][j];
      for (let k = 0; k < j; k += 1) value -= lower[i][k] * lower[j][k];
      if (i === j) {
        if (value < -tolerance) throw new Error("Korelasyon matrisi pozitif yarı tanımlı olmalıdır.");
        lower[i][j] = Math.sqrt(Math.max(0, value));
      } else if (lower[j][j] > tolerance) {
        lower[i][j] = value / lower[j][j];
      } else if (Math.abs(value) > tolerance) {
        throw new Error("Korelasyon matrisi pozitif yarı tanımlı olmalıdır.");
      }
    }
  }
  const rollerInputs = sample => ({
    frontRollerDiameterMm: sample.frontRollerDiameterMm, frontRollerRpm: sample.frontRollerRpm,
    middleRollerDiameterMm: sample.middleRollerDiameterMm, middleRollerRpm: sample.middleRollerRpm,
    backRollerDiameterMm: sample.backRollerDiameterMm, backRollerRpm: sample.backRollerRpm
  });
  const evaluate = sample => {
    const zoneInputs = rollerInputs(sample);
    const breakDraft = engine.run("ring.draft.break-from-roller-speeds", zoneInputs).value;
    const mainDraft = engine.run("ring.draft.main-from-roller-speeds", zoneInputs).value;
    const totalDraft = engine.run("ring.draft.total-from-three-roller-speeds", zoneInputs).value;
    const frontSpeed = engine.run("ring.roller.surface-speed", {
      diameterMm: sample.frontRollerDiameterMm, rpm: sample.frontRollerRpm
    }).value;
    const middleSpeed = engine.run("ring.roller.surface-speed", {
      diameterMm: sample.middleRollerDiameterMm, rpm: sample.middleRollerRpm
    }).value;
    const backSpeed = engine.run("ring.roller.surface-speed", {
      diameterMm: sample.backRollerDiameterMm, rpm: sample.backRollerRpm
    }).value;
    return {
      breakDraft, mainDraft, totalDraft, linearDraft: sample.inputTex / sample.outputTex,
      frontRollerSurfaceSpeed: frontSpeed, middleRollerSurfaceSpeed: middleSpeed,
      backRollerSurfaceSpeed: backSpeed,
      theoreticalOutputTex: sample.inputTex / totalDraft,
      inputMassFlowKgPerHourPerEnd: sample.inputTex * backSpeed * 60 / 1000000,
      outputMassFlowKgPerHourPerEnd: sample.outputTex * frontSpeed * 60 / 1000000
    };
  };
  const nominal = evaluate(base);
  const derivatives = Object.fromEntries(Object.keys(nominal).map(key => [key, []]));
  const relativeStepFactors = Object.freeze([1e-3, 3e-4, 1e-4, 3e-5, 1e-5]);
  const derivativeDiagnostics = Object.fromEntries(Object.keys(nominal).map(key => [key, []]));
  const inputs = eligible.map(row => {
    const outputEffects = {};
    for (const outputKey of Object.keys(nominal)) {
      const derivativeSeries = relativeStepFactors.map(factor => {
        const step = base[row.key] * factor;
        const low = evaluate({ ...base, [row.key]: base[row.key] - step });
        const high = evaluate({ ...base, [row.key]: base[row.key] + step });
        const derivative = (high[outputKey] - low[outputKey]) / (2 * step);
        if (!Number.isFinite(derivative)) throw new Error("Ölçüm hata yayılımı sonlu bir türev üretemedi.");
        return Object.freeze({ relativeStepFactor: factor, absoluteStep: step, derivative });
      });
      const derivative = derivativeSeries[derivativeSeries.length - 1].derivative;
      const changes = derivativeSeries.slice(1).map((item, index) => {
        const previous = derivativeSeries[index].derivative;
        const denominator = Math.max(Math.abs(previous), Math.abs(item.derivative));
        return denominator === 0 ? 0 : Math.abs(item.derivative - previous) / denominator * 100;
      });
      const maxAdjacentChangePercent = Math.max(...changes);
      const standardContribution = derivative * row.sampleStandardDeviation;
      if (!Number.isFinite(standardContribution) || !Number.isFinite(maxAdjacentChangePercent)) {
        throw new Error("Ölçüm hata yayılımı sonlu bir aralıkta hesaplanamadı.");
      }
      derivatives[outputKey].push(derivative);
      derivativeDiagnostics[outputKey].push(maxAdjacentChangePercent);
      outputEffects[outputKey] = Object.freeze({
        derivative, standardContribution, derivativeSeries: Object.freeze(derivativeSeries),
        maxAdjacentChangePercent
      });
    }
    return Object.freeze({
      key: row.key, label: row.label, unit: row.unit, count: row.count,
      sampleStandardDeviation: row.sampleStandardDeviation,
      outputEffects: Object.freeze(outputEffects)
    });
  });
  const outputs = Object.fromEntries(Object.keys(nominal).map(key => {
    let variance = 0;
    let independentVariance = 0;
    for (let i = 0; i < eligible.length; i += 1) {
      independentVariance += derivatives[key][i] ** 2 * eligible[i].sampleStandardDeviation ** 2;
      for (let j = 0; j < eligible.length; j += 1) {
        variance += derivatives[key][i] * derivatives[key][j] *
          eligible[i].sampleStandardDeviation * eligible[j].sampleStandardDeviation * matrix[i][j];
      }
    }
    const covarianceAdjustment = variance - independentVariance;
    if (variance < -1e-10 || !Number.isFinite(variance) || !Number.isFinite(independentVariance) ||
        !Number.isFinite(covarianceAdjustment)) {
      throw new Error("Kovaryans hesabı geçerli bir varyans üretmedi.");
    }
    const combinedStandardUncertainty = Math.sqrt(Math.max(0, variance));
    const independentStandardUncertainty = Math.sqrt(Math.max(0, independentVariance));
    const covarianceAdjustmentPercent = independentVariance === 0 ? null :
      covarianceAdjustment / independentVariance * 100;
    const relativePercent = combinedStandardUncertainty / Math.abs(nominal[key]) * 100;
    return [key, Object.freeze({
      nominal: nominal[key], combinedStandardUncertainty, relativePercent,
      independentVariance, independentStandardUncertainty, covarianceAdjustment,
      covarianceAdjustmentPercent, contributingInputCount: eligible.length
    })];
  }));
  const nonlinearSamples = [];
  if (eligible.length) {
    const scale = Math.sqrt(eligible.length);
    for (let column = 0; column < eligible.length; column += 1) {
      for (const sign of [-1, 1]) {
        const sample = { ...base };
        for (let row = 0; row < eligible.length; row += 1) {
          const key = eligible[row].key;
          sample[key] += sign * scale * lower[row][column] * eligible[row].sampleStandardDeviation;
          if (!Number.isFinite(sample[key]) || sample[key] <= 0) {
            throw new Error("Korelasyonlu deterministik kontrol noktası pozitif girdi sınırını aşıyor; ölçüm değişkenliği bu yaklaşım için fazla büyük.");
          }
        }
        nonlinearSamples.push(evaluate(sample));
      }
    }
  }
  const nonlinearComparison = Object.fromEntries(Object.keys(nominal).map(key => {
    const values = nonlinearSamples.map(sample => sample[key]);
    const mean = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : nominal[key];
    const variance = values.length ? values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length : 0;
    const standardDeviation = Math.sqrt(variance);
    const firstOrder = outputs[key].combinedStandardUncertainty;
    const differencePercent = firstOrder === 0 ? (standardDeviation === 0 ? 0 : null) :
      Math.abs(standardDeviation - firstOrder) / firstOrder * 100;
    if (![mean, standardDeviation].every(Number.isFinite) ||
        (differencePercent !== null && !Number.isFinite(differencePercent))) {
      throw new Error("Doğrusal olmayan kontrol hesabı sonlu sonuç üretmedi.");
    }
    return [key, Object.freeze({
      mean, standardDeviation, firstOrderStandardDeviation: firstOrder,
      differencePercent,
      min: values.length ? Math.min(...values) : nominal[key],
      max: values.length ? Math.max(...values) : nominal[key],
      pointCount: values.length
    })];
  }));
  return Object.freeze({
    method: matrixSource ? "FIRST_ORDER_COVARIANCE" : "RSS_FIRST_ORDER_INDEPENDENT",
    correlationPairs: Object.freeze(correlations),
    measuredInputCount: inputs.length, measuredSeriesCount: measurements.measuredFieldCount,
    excludedSingleReadingCount: measurements.rows.filter(row => row.sampleStandardDeviation === null).length,
    inputs: Object.freeze(inputs), outputs: Object.freeze(outputs),
    derivativeStability: Object.freeze(Object.fromEntries(Object.entries(derivativeDiagnostics).map(([key, values]) => [
      key, Object.freeze({ relativeStepFactors, maxAdjacentChangePercent: values.length ? Math.max(...values) : 0 })
    ]))),
    nonlinearComparison: Object.freeze(nonlinearComparison),
    nonlinearPointCount: nonlinearSamples.length,
    nonlinearMethod: "SYMMETRIC_CUBATURE_2N"
  });
}
export function calculateDraftingSensitivity(engine, raw) {
  const base = parsePositiveInputs(raw, ["inputTex", "outputTex", "frontRollerDiameterMm", "frontRollerRpm", "middleRollerDiameterMm", "middleRollerRpm", "backRollerDiameterMm", "backRollerRpm"]);
  const readUncertainty = (value, label) => {
    const n = Number(String(value ?? "").trim().replace(",", "."));
    if (!Number.isFinite(n) || n < 0 || n >= 100) throw new Error(label + " 0 ile 100 arasında olmalıdır (100 hariç).");
    return n / 100;
  };
  const texU = readUncertainty(raw.texUncertaintyPercent, "Tex ölçüm belirsizliği");
  const diameterU = readUncertainty(raw.diameterUncertaintyPercent, "Silindir çapı belirsizliği");
  const rpmU = readUncertainty(raw.rpmUncertaintyPercent, "Silindir devri belirsizliği");
  const keys = Object.keys(base);
  const ranges = {
    totalDraft: { min: Infinity, max: -Infinity },
    linearDraft: { min: Infinity, max: -Infinity },
    theoreticalOutputTex: { min: Infinity, max: -Infinity },
    inputMassFlowKgPerHourPerEnd: { min: Infinity, max: -Infinity },
    outputMassFlowKgPerHourPerEnd: { min: Infinity, max: -Infinity }
  };
  const uncertaintyFor = key => key === "inputTex" || key === "outputTex" ? texU :
    key.endsWith("DiameterMm") ? diameterU : rpmU;
  const update = (range, value) => { range.min = Math.min(range.min, value); range.max = Math.max(range.max, value); };
  for (let mask = 0; mask < 256; mask += 1) {
    const sample = {};
    keys.forEach((key, index) => {
      const u = uncertaintyFor(key);
      sample[key] = base[key] * (1 + ((mask >> index) & 1 ? 1 : -1) * u);
    });
    const zone = {
      frontRollerDiameterMm: sample.frontRollerDiameterMm, frontRollerRpm: sample.frontRollerRpm,
      middleRollerDiameterMm: sample.middleRollerDiameterMm, middleRollerRpm: sample.middleRollerRpm,
      backRollerDiameterMm: sample.backRollerDiameterMm, backRollerRpm: sample.backRollerRpm
    };
    const totalDraft = engine.run("ring.draft.total-from-three-roller-speeds", zone).value;
    const frontSpeed = engine.run("ring.roller.surface-speed", { diameterMm: sample.frontRollerDiameterMm, rpm: sample.frontRollerRpm }).value;
    const backSpeed = engine.run("ring.roller.surface-speed", { diameterMm: sample.backRollerDiameterMm, rpm: sample.backRollerRpm }).value;
    update(ranges.totalDraft, totalDraft);
    update(ranges.linearDraft, sample.inputTex / sample.outputTex);
    update(ranges.theoreticalOutputTex, sample.inputTex / totalDraft);
    update(ranges.inputMassFlowKgPerHourPerEnd, sample.inputTex * backSpeed * 60 / 1000000);
    update(ranges.outputMassFlowKgPerHourPerEnd, sample.outputTex * frontSpeed * 60 / 1000000);
  }
  const nominal = calculateDraftingResults(engine, Object.fromEntries(keys.map(key => [key, String(base[key])])));
  const evaluate = sample => {
    const zone = {
      frontRollerDiameterMm: sample.frontRollerDiameterMm, frontRollerRpm: sample.frontRollerRpm,
      middleRollerDiameterMm: sample.middleRollerDiameterMm, middleRollerRpm: sample.middleRollerRpm,
      backRollerDiameterMm: sample.backRollerDiameterMm, backRollerRpm: sample.backRollerRpm
    };
    const totalDraft = engine.run("ring.draft.total-from-three-roller-speeds", zone).value;
    const frontSpeed = engine.run("ring.roller.surface-speed", { diameterMm: sample.frontRollerDiameterMm, rpm: sample.frontRollerRpm }).value;
    const backSpeed = engine.run("ring.roller.surface-speed", { diameterMm: sample.backRollerDiameterMm, rpm: sample.backRollerRpm }).value;
    return {
      totalDraft, theoreticalOutputTex: sample.inputTex / totalDraft,
      linearDraft: sample.inputTex / sample.outputTex,
      inputMassFlowKgPerHourPerEnd: sample.inputTex * backSpeed * 60 / 1000000,
      outputMassFlowKgPerHourPerEnd: sample.outputTex * frontSpeed * 60 / 1000000
    };
  };
  const nominalOutputs = evaluate(base);
  const inputLabels = {
    inputTex: "Giriş fitil tex", outputTex: "Çıkış tex",
    frontRollerDiameterMm: "Ön silindir çapı", frontRollerRpm: "Ön silindir devri",
    middleRollerDiameterMm: "Orta silindir çapı", middleRollerRpm: "Orta silindir devri",
    backRollerDiameterMm: "Arka silindir çapı", backRollerRpm: "Arka silindir devri"
  };
  const sensitivities = keys.map(key => {
    const u = uncertaintyFor(key);
    const lowInput = { ...base, [key]: base[key] * (1 - u) };
    const highInput = { ...base, [key]: base[key] * (1 + u) };
    const low = evaluate(lowInput);
    const high = evaluate(highInput);
    const metrics = {};
    for (const metric of Object.keys(nominalOutputs)) {
      const span = Math.abs(high[metric] - low[metric]);
      metrics[metric] = Object.freeze({
        low: Math.min(low[metric], high[metric]), high: Math.max(low[metric], high[metric]),
        span, relativeSpanPercent: nominalOutputs[metric] === 0 ? null : span / Math.abs(nominalOutputs[metric]) * 100
      });
    }
    return Object.freeze({ key, label: inputLabels[key], uncertaintyPercent: u * 100, metrics: Object.freeze(metrics) });
  }).sort((a, b) => b.metrics.theoreticalOutputTex.span - a.metrics.theoreticalOutputTex.span);
  const result = Object.fromEntries(Object.entries(ranges).map(([key, range]) => [key, Object.freeze(range)]));
  return Object.freeze({
    nominalTotalDraft: nominal.totalDraft,
    nominalLinearDraft: nominal.linear,
    nominalTheoreticalOutputTex: nominal.theoreticalOutputTex,
    nominalInputMassFlowKgPerHourPerEnd: nominal.inputMassFlowKgPerHourPerEnd,
    nominalOutputMassFlowKgPerHourPerEnd: nominal.outputMassFlowKgPerHourPerEnd,
    uncertainty: Object.freeze({
      texPercent: texU * 100, diameterPercent: diameterU * 100, rpmPercent: rpmU * 100
    }),
    ranges: Object.freeze(result),
    sensitivities: Object.freeze(sensitivities),
    cornerEvaluations: 256
  });
}

function renderHistory(storage) {
  const entries = readCalculationHistory(storage, "ring.draft.*");
  if (!entries.length) return '<p class="hint">Henüz kaydedilmiş çekim hesabı yok. Kayıtlar bu cihazda tutulur.</p>';
  return `<ul class="calculation-history-list">${entries.slice(0, 8).map(entry => `
    <li><span><strong>${fmt(entry.value)} ${safe(entry.outputUnit)}</strong><small>${safe(entry.label)} · ${safe(new Date(entry.timestamp).toLocaleString("tr-TR"))}</small></span></li>`).join("")}</ul>`;
}

export function renderDraftingScreen(engine, app) {
  const storage = getCalculationHistoryStorage();
  app.innerHTML = `
<section class="panel">
  <div class="panel-heading"><div><p class="eyebrow">RIETER RING · ÇEKİM HESAPLAMALARI</p><h2>Fitil çekimi ve silindir hızları</h2></div><span class="pill">Teorik hesap</span></div>
  <p class="intro">Fitil ve çıkış ipliği doğrusal yoğunluklarından toplam çekimi; arka, orta ve ön silindir değerlerinden koparma, ana ve toplam çekimi hesaplayın.</p>
  <form id="drafting-form" novalidate>
    <fieldset><legend>1. İplik doğrusal yoğunlukları</legend><div class="grid">
      <label>Giriş fitil doğrusal yoğunluğu (tex)<input name="inputTex" inputmode="decimal" placeholder="Fitil tex" required></label>
      <label>Çıkış ipliği / kılıf bileşeni (tex)<input name="outputTex" inputmode="decimal" placeholder="Çıkış tex" required></label>
    </div></fieldset>
    <fieldset><legend>2. Ön silindir değerleri</legend><div class="grid">
      <label>Ön silindir çapı (mm)<input name="frontRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
      <label>Ön silindir devri (dev/dak)<input name="frontRollerRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <fieldset><legend>3. Orta silindir değerleri</legend><div class="grid">
      <label>Orta silindir çapı (mm)<input name="middleRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
      <label>Orta silindir devri (dev/dak)<input name="middleRollerRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <fieldset><legend>4. Arka silindir değerleri</legend><div class="grid">
      <label>Arka silindir çapı (mm)<input name="backRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
      <label>Arka silindir devri (dev/dak)<input name="backRollerRpm" inputmode="decimal" placeholder="RPM" required></label>
    </div></fieldset>
    <button class="primary" type="submit">Çekim ve hızları hesapla</button>
    <p id="drafting-error" class="error" role="alert" hidden></p>
  </form>
  <section id="drafting-result" class="results" aria-live="polite" hidden></section>
  <fieldset class="sub-panel"><legend>5. Hedef çekimden gerekli devirleri bul</legend>
    <p class="intro">Hedef toplam çekimi ve koparma çekimini belirleyin. Arka silindir devrini referans alarak orta ve ön silindir için teorik devirleri hesaplayın.</p>
    <form id="drafting-reverse-form" novalidate>
      <div class="grid">
        <label>Hedef toplam çekim (kat)<input name="targetTotalDraft" inputmode="decimal" placeholder="Örn. 20" required></label>
        <label>Hedef koparma çekimi (kat)<input name="targetBreakDraft" inputmode="decimal" placeholder="Örn. 1,3" required></label>
        <label>Ön silindir çapı (mm)<input name="frontRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
        <label>Orta silindir çapı (mm)<input name="middleRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
        <label>Arka silindir çapı (mm)<input name="backRollerDiameterMm" inputmode="decimal" placeholder="Ölçülen çap" required></label>
        <label>Referans arka silindir devri (dev/dak)<input name="backRollerRpm" inputmode="decimal" placeholder="Girilen / bilinen devir" required></label>
      </div>
      <button class="primary" type="submit">Gerekli silindir devirlerini hesapla</button>
      <p id="drafting-reverse-error" class="error" role="alert" hidden></p>
    </form>
    <section id="drafting-reverse-result" class="results" aria-live="polite" hidden></section>
  <fieldset class="sub-panel"><legend>6. Ölçüm belirsizliği ve çekim hassasiyeti</legend>
    <p class="intro">İleri çekim formundaki aynı nominal değerleri buraya girin. Tex, silindir çapı ve devir için ayrı bağıl belirsizlik yüzdeleri tanımlayın. Sekiz girdinin tüm alt/üst kombinasyonları taranarak teorik sonuç aralıkları hesaplanır.</p>
    <form id="drafting-sensitivity-form" novalidate><div class="grid">
      <label>Giriş fitil tex<input name="inputTex" inputmode="decimal" required></label>
      <label>Çıkış tex<input name="outputTex" inputmode="decimal" required></label>
      <label>Ön silindir çapı (mm)<input name="frontRollerDiameterMm" inputmode="decimal" required></label>
      <label>Ön silindir devri (dev/dak)<input name="frontRollerRpm" inputmode="decimal" required></label>
      <label>Orta silindir çapı (mm)<input name="middleRollerDiameterMm" inputmode="decimal" required></label>
      <label>Orta silindir devri (dev/dak)<input name="middleRollerRpm" inputmode="decimal" required></label>
      <label>Arka silindir çapı (mm)<input name="backRollerDiameterMm" inputmode="decimal" required></label>
      <label>Arka silindir devri (dev/dak)<input name="backRollerRpm" inputmode="decimal" required></label>
      <label>Tex belirsizliği (%)<input name="texUncertaintyPercent" inputmode="decimal" value="0" required></label>
      <label>Çap belirsizliği (%)<input name="diameterUncertaintyPercent" inputmode="decimal" value="0" required></label>
      <label>Devir belirsizliği (%)<input name="rpmUncertaintyPercent" inputmode="decimal" value="0" required></label>
    </div><button class="primary" type="submit">Hassasiyet aralığını hesapla</button><p id="drafting-sensitivity-error" class="error" role="alert" hidden></p></form>
    <section id="drafting-sensitivity-result" class="results" aria-live="polite" hidden></section>
    <fieldset class="sub-panel"><legend>7. Gerçek ölçüm serisi karşılaştırması</legend>
      <p class="intro">Nominal değerleri yukarıdaki hassasiyet formundan alır. Her alana aynı büyüklükte tekrarlı ölçümleri noktalı virgülle ayırarak girin; Türkçe ondalık virgül desteklenir. Boş bırakılan seriler rapora alınmaz.</p>
      <form id="drafting-measurement-form" novalidate><div class="grid">
        <label>Giriş fitil tex ölçümleri<input name="measurements_inputTex" placeholder="Örn. 100,1; 100,0; 99,9"></label>
        <label>Çıkış tex ölçümleri<input name="measurements_outputTex" placeholder="Örn. 20,0; 20,1; 19,9"></label>
        <label>Ön silindir çapı (mm)<input name="measurements_frontRollerDiameterMm" placeholder="Örn. 28,01; 28,00"></label>
        <label>Ön silindir devri<input name="measurements_frontRollerRpm" placeholder="Örn. 300; 301"></label>
        <label>Orta silindir çapı (mm)<input name="measurements_middleRollerDiameterMm" placeholder="Ölçümleri ; ile ayırın"></label>
        <label>Orta silindir devri<input name="measurements_middleRollerRpm" placeholder="Ölçümleri ; ile ayırın"></label>
        <label>Arka silindir çapı (mm)<input name="measurements_backRollerDiameterMm" placeholder="Ölçümleri ; ile ayırın"></label>
        <label>Arka silindir devri<input name="measurements_backRollerRpm" placeholder="Ölçümleri ; ile ayırın"></label>
      </div>
      <label>İsteğe bağlı ölçüm korelasyonları (JSON)
        <textarea name="measurementCorrelations" rows="3" placeholder='{"inputTex|outputTex":0.4,"frontRollerRpm|backRollerRpm":-0.2}'></textarea>
      </label>
      <p class="hint">Yalnızca tekrarlı ölçüm serileri arasında bilinen korelasyonları girin. Belirtilmeyen çiftler sıfır korelasyon varsayılır. Katsayılar -1 ile +1 arasındadır; tüm matrisin matematiksel olarak geçerli olması gerekir.</p>
      <button class="primary" type="submit">Ölçüm raporunu oluştur</button><p id="drafting-measurement-error" class="error" role="alert" hidden></p></form>
      <section id="drafting-measurement-result" class="results" aria-live="polite" hidden></section>
      <p class="hint">Standart sapma, en az iki tekrar için örnek standart sapmasıdır (n−1). Tek ölçümde hesaplanamaz. Sapma ve değişim katsayısı yalnızca girilen ölçüm serisini ve nominal karşılaştırma değerini tanımlar; cihaz doğruluğu, proses kabulü veya makine toleransı değildir.</p>
    </fieldset>
  </fieldset>

  <section class="subpanel"><div class="panel-heading"><h3>Son çekim hesaplamaları</h3><button class="secondary-button" id="clear-drafting-history" type="button">Geçmişi temizle</button></div><div id="drafting-history">${renderHistory(storage)}</div><p class="hint" id="drafting-history-status" role="status"></p></section>
  </fieldset>
  <p class="disclaimer">Koparma çekimi = orta/arka silindir çevresel hız oranı; ana çekim = ön/orta silindir çevresel hız oranı. Toplam çekim bu iki oranın çarpımına eşittir. Ters hesapta arka silindir devri referans alınır; orta ve ön devirler hedef oranlardan türetilir. Çap ve devirler kullanıcı tarafından girilir; makineye özgü ayar veya limit varsayılmaz. Hesaplar teoriktir; kayma, apron etkisi, deformasyon ve ölçüm belirsizliği dahil değildir. Makinenizin çekim düzeni üç silindir hızına bu şekilde karşılık gelmiyorsa bu bölgesel hesap uygulanmamalıdır.</p>
</section>`;
  const form = app.querySelector("#drafting-form");
  const error = app.querySelector("#drafting-error");
  const output = app.querySelector("#drafting-result");
  const reverseForm = app.querySelector("#drafting-reverse-form");
  const reverseError = app.querySelector("#drafting-reverse-error");
  const reverseOutput = app.querySelector("#drafting-reverse-result");
  const history = app.querySelector("#drafting-history");
  const historyStatus = app.querySelector("#drafting-history-status");
  const storageStatus = getCalculationHistoryStorageStatus(storage);
  historyStatus.textContent = storageStatus.message;
  app.querySelector("#clear-drafting-history").addEventListener("click", () => {
    const cleared = clearCalculationHistory(storage, "ring.draft.*");
    historyStatus.textContent = cleared ? "" : "Geçmiş temizlenemedi. Cihaz depolama alanını kontrol edin.";
    history.innerHTML = renderHistory(storage);
  });

  form.addEventListener("submit", event => {
    event.preventDefault(); error.hidden = true; output.hidden = true;
    try {
      const result = calculateDraftingResults(engine, Object.fromEntries(new FormData(form).entries()));
      output.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Çekim ve silindir hızları</h3></div><span class="pill">Teorik sonuç</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Toplam çekim (silindir hızları)</span><strong>${fmt(result.totalDraft)} kat</strong></article>
          <article class="metric"><span>Koparma / break draft</span><strong>${fmt(result.breakDraft)} kat</strong></article>
          <article class="metric"><span>Ana / main draft</span><strong>${fmt(result.mainDraft)} kat</strong></article>
          <article class="metric"><span>Doğrusal yoğunluktan toplam çekim</span><strong>${fmt(result.linear)} kat</strong></article>
          <article class="metric"><span>Ön silindir çevresel hızı</span><strong>${fmt(result.frontSpeed)} m/dak</strong></article>
          <article class="metric"><span>Ters hesap yeniden toplam çekim</span><strong>${fmt(result.roundTripTotalDraft)} kat</strong></article>
          <article class="metric"><span>Yeniden hesaplanan toplam çekim farkı</span><strong>${fmt(result.roundTripTotalDifference)} kat</strong></article>
          <article class="metric"><span>Yeniden hesaplanan koparma çekimi</span><strong>${fmt(result.roundTripBreakDraft)} kat</strong></article>
          <article class="metric"><span>Orta silindir çevresel hızı</span><strong>${fmt(result.middleSpeed)} m/dak</strong></article>
          <article class="metric"><span>Arka silindir çevresel hızı</span><strong>${fmt(result.backSpeed)} m/dak</strong></article>
          <article class="metric"><span>Silindir çekimine göre teorik çıkış tex</span><strong>${fmt(result.theoreticalOutputTex)} tex</strong></article>
          <article class="metric"><span>Hedef çıkış tex için gereken giriş</span><strong>${fmt(result.requiredInputTex)} tex</strong></article>
          <article class="metric"><span>Silindir ve tex toplam çekim farkı</span><strong>${fmt(result.difference)} %</strong></article>
          <article class="metric"><span>Hedef giriş tex ile hesaplanan fark</span><strong>${fmt(result.requiredInputTexDifference)} tex</strong></article>
          <article class="metric"><span>Koparma × ana çekim − toplam çekim</span><strong>${fmt(result.zoneProductDifference)} kat</strong></article>
          <article class="metric"><span>Fitil giriş kütle akışı (tek uç)</span><strong>${fmt(result.inputMassFlowKgPerHourPerEnd)} kg/saat</strong></article>
          <article class="metric"><span>İplik çıkış kütle akışı (tek uç)</span><strong>${fmt(result.outputMassFlowKgPerHourPerEnd)} kg/saat</strong></article>
          <article class="metric"><span>Giriş/çıkış kütle akışı farkı</span><strong>${fmt(result.massFlowDifferenceKgPerHourPerEnd)} kg/saat</strong><small>Bağıl fark: ${fmt(result.massFlowDifferencePercent)}%</small></article>
        </div>
        <p class="hint">Kontrol: koparma çekimi × ana çekim = ${fmt(result.breakDraft * result.mainDraft)} kat. Hesaplanan toplam çekim = ${fmt(result.totalDraft)} kat.</p>
        <p class="hint">Kütle dengesi, tex (g/1000 m) ve silindir çevresel hızlarından tek fitil/iplik ucu için teorik kg/saat olarak hesaplanır. Giriş ve çıkış akış farkı; kayma, lif kaybı, nem, ölçüm belirsizliği veya proses etkilerini teşhis etmez. Hesap ideal ve kayıpsız akış varsayımıyla karşılaştırma içindir.</p>
        ${renderCalculationTraceList(result.traces)}`;
      output.hidden = false;
      const saved = saveCalculationHistory(storage, {
        calculationId: "ring.draft.forward-workflow", label: "İleri çekim ve silindir hızları",
        value: result.totalDraft, outputUnit: "kat",
        inputs: result.values, timestamp: new Date().toISOString()
      });
      historyStatus.textContent = saved ? "" : "Hesaplama yapıldı ancak geçmişe kaydedilemedi. Cihaz depolama alanını kontrol edin.";
      history.innerHTML = renderHistory(storage);
    } catch (err) {
      error.textContent = err instanceof Error ? err.message : "Hesaplama yapılamadı.";
      error.hidden = false;
    }
  });

  reverseForm.addEventListener("submit", event => {
    event.preventDefault(); reverseError.hidden = true; reverseOutput.hidden = true;
    try {
      const result = calculateReverseDraftingResults(engine, Object.fromEntries(new FormData(reverseForm).entries()));
      const inputs = result.inputs;
      reverseOutput.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">TERS HESAPLAMA SONUCU</p><h3>Gerekli silindir devirleri</h3></div><span class="pill">Teorik sonuç</span></div>
        <div class="results-grid">
          <article class="metric featured"><span>Gerekli ön silindir devri</span><strong>${fmt(result.frontRpm)} dev/dak</strong></article>
          <article class="metric"><span>Gerekli orta silindir devri</span><strong>${fmt(result.middleRpm)} dev/dak</strong></article>
          <article class="metric"><span>Referans arka silindir devri</span><strong>${fmt(inputs.backRollerRpm)} dev/dak</strong></article>
          <article class="metric"><span>Hedef koparma çekimi</span><strong>${fmt(inputs.targetBreakDraft)} kat</strong></article>
          <article class="metric"><span>Hesaplanan ana çekim</span><strong>${fmt(result.mainDraft)} kat</strong></article>
          <article class="metric"><span>Hedef toplam çekim</span><strong>${fmt(inputs.targetTotalDraft)} kat</strong></article>
          <article class="metric"><span>Arka silindir çevresel hızı</span><strong>${fmt(result.backSpeed)} m/dak</strong></article>
          <article class="metric"><span>Orta silindir çevresel hızı</span><strong>${fmt(result.middleSpeed)} m/dak</strong></article>
          <article class="metric"><span>Ön silindir çevresel hızı</span><strong>${fmt(result.frontSpeed)} m/dak</strong></article>
        </div>
        <p class="hint">Kontrol: ${fmt(inputs.targetBreakDraft)} × ${fmt(result.mainDraft)} = ${fmt(inputs.targetBreakDraft * result.mainDraft)} kat toplam çekim.</p>
        ${renderCalculationTraceList(result.traces)}`;
      reverseOutput.hidden = false;
      saveCalculationHistory(storage, {
        calculationId: "ring.draft.reverse-workflow", label: "Ters çekim / gerekli silindir devirleri",
        value: result.frontRpm, outputUnit: "dev/dak",
        inputs, timestamp: new Date().toISOString()
      });
      history.innerHTML = renderHistory(storage);
    } catch (err) {
      reverseError.textContent = err instanceof Error ? err.message : "Ters hesaplama yapılamadı.";
      reverseError.hidden = false;
    }
  });
  const measurementForm = app.querySelector("#drafting-measurement-form");
  const measurementError = app.querySelector("#drafting-measurement-error");
  const measurementOutput = app.querySelector("#drafting-measurement-result");
  measurementForm.addEventListener("submit", event => {
    event.preventDefault(); measurementError.hidden = true; measurementOutput.hidden = true;
    try {
      const nominal = Object.fromEntries(new FormData(sensitivityForm).entries());
      const measured = Object.fromEntries(new FormData(measurementForm).entries());
      const reportInput = { ...nominal, ...measured };
      const result = calculateDraftingMeasurementSeries(reportInput);
      const crossValidation = calculateDraftingMeasurementCrossValidation(engine, reportInput);
      const errorPropagation = calculateDraftingMeasurementErrorPropagation(engine, reportInput);
      const metricLabels = {
        breakDraft: ["Koparma çekimi", "kat"], mainDraft: ["Ana çekim", "kat"],
        totalDraft: ["Toplam çekim", "kat"], linearDraft: ["Doğrusal yoğunluk çekimi", "kat"],
        frontRollerSurfaceSpeed: ["Ön silindir çevresel hızı", "m/dak"],
        middleRollerSurfaceSpeed: ["Orta silindir çevresel hızı", "m/dak"],
        backRollerSurfaceSpeed: ["Arka silindir çevresel hızı", "m/dak"],
        theoreticalOutputTex: ["Teorik çıkış tex", "tex"],
        inputMassFlowKgPerHourPerEnd: ["Giriş kütle akışı / uç", "kg/saat"],
        outputMassFlowKgPerHourPerEnd: ["Çıkış kütle akışı / uç", "kg/saat"]
      };
      measurementOutput.innerHTML = `
        <div class="result-heading"><div><p class="eyebrow">ÖLÇÜM SERİSİ RAPORU</p><h3>Nominal değer ve ölçüm karşılaştırması</h3></div><span class="pill">${result.measuredFieldCount} ölçüm grubu</span></div>
        <p class="hint">Sağlam tarama: medyan ve MAD (medyan mutlak sapma) raporlanır. MAD sıfırsa modified z-skoru tanımsızdır ve hiçbir değer otomatik işaretlenmez. En az üç ölçümde |modified z| &gt; 3,5 yalnızca inceleme işaretidir; ölçümler silinmez, düzeltilmez ve proses uygunsuzluğu kararı verilmez. Sıra trendi girilen sıraya göre doğrusal regresyon eğimidir. 3'lü hareketli ortalama ardışık üç değeri yumuşatır; aynı pencerenin örnek standart sapması yerel yayılımı gösterir. ardışık değişim değerleri her komşu ölçümün mutlak ve yüzdesel farkını gösterir. Bunlar betimsel göstergelerdir; lag-1 katsayısı en az üç değişken ölçüm gerektirir ve istatistiksel anlamlılık, kontrol sınırı veya nedensellik kanıtı değildir. Zaman veya proses nedeni hakkında tek başına kanıt değildir. Alt grup karşılaştırması için her gruptaki ölçümleri noktalı virgülle, grupları | işaretiyle ayırın (ör. 10;12;14 | 20;22;24); karşılaştırma için her alt grupta en az iki ölçüm gerekir. Alt grup ortalama aralığı ve birleştirilmiş grup içi standart sapma betimseldir. Ağırlıklı grup ortalaması standart sapması, grup büyüklüklerini frekans ağırlığı olarak kullanır; eşit olmayan alt grup sayılarında grupları eşit ağırlıklı saymaz ve tek başına proses yeterlilik göstergesi değildir. Grup içi ve gruplar arası kareler toplamı toplam kareler toplamına ayrıştırılır; betimsel F oranı yalnızca bu veri setinin varyans bileşenlerini karşılaştırır, hipotez testi/p-değeri veya proses kararlılığı kararı değildir. Hiçbir ölçüm çıkarılmaz.</p>
        <div class="table-wrap"><table><thead><tr><th>Ölçüm</th><th>Tekrar</th><th>Ortalama</th><th>Medyan</th><th>MAD</th><th>Aykırı gözlem taraması</th><th>Sıra trendi</th><th>Ardışık ilişki (lag-1)</th><th>3'lü hareketli ortalama (son)</th><th>3'lü hareketli std. sapma (son)</th><th>Alt grup karşılaştırması</th><th>Ağırlıklı grup ort. std. sapma</th><th>Grup içi / gruplar arası KT</th><th>Betimsel F oranı</th><th>En büyük ardışık değişim</th><th>Min–maks</th><th>Aralık</th><th>Örnek std. sapma</th><th>Değişim katsayısı</th><th>Girilen belirsizlik</th><th>Std. sapma / belirsizlik</th><th>Nominal sapma / belirsizlik</th><th>Nominal fark</th></tr></thead><tbody>
        ${result.rows.map(row => `<tr><td>${safe(row.label)}</td><td>${row.count}</td><td>${fmt(row.mean)} ${row.unit}</td><td>${fmt(row.median)} ${row.unit}</td><td>${fmt(row.medianAbsoluteDeviation)} ${row.unit}</td><td>${row.outlierScreeningStatus === "INSUFFICIENT_READINGS" ? "En az 3 ölçüm gerekli" : row.outlierScreeningStatus === "ZERO_MAD_UNRESOLVED" ? "MAD sıfır; skor hesaplanamadı" : row.outlierCount ? "İncele: " + row.outlierPositions.join(", ") : "İşaretlenen yok"}</td><td>${row.sequenceTrend.available ? (row.sequenceTrend.direction === "INCREASING" ? "Artan" : row.sequenceTrend.direction === "DECREASING" ? "Azalan" : "Sabit") + " · " + fmt(row.sequenceTrend.slopePerReading) + " " + row.unit + "/ölçüm; R² " + fmt(row.sequenceTrend.rSquared) : "En az 2 ölçüm gerekli"}</td><td>${row.sequenceTrend.lagOneAutocorrelation === null ? "—" : fmt(row.sequenceTrend.lagOneAutocorrelation)}</td><td>${row.sequenceDiagnostics.latestMovingAverage === null ? "En az 3 ölçüm gerekli" : fmt(row.sequenceDiagnostics.latestMovingAverage) + " " + row.unit}</td><td>${row.sequenceDiagnostics.latestMovingStandardDeviation === null ? "En az 3 ölçüm gerekli" : fmt(row.sequenceDiagnostics.latestMovingStandardDeviation) + " " + row.unit}</td><td>${row.subgroupAnalysis.available ? row.subgroupAnalysis.subgroupCount + " grup · ort. aralığı " + fmt(row.subgroupAnalysis.subgroupMeanRange) + " " + row.unit + " (" + fmt(row.subgroupAnalysis.subgroupMeanRangePercent) + "%) · grup içi std. " + fmt(row.subgroupAnalysis.pooledWithinGroupStandardDeviation) : "Tek grup; karşılaştırma yok"}</td><td>${row.subgroupAnalysis.weightedSubgroupMeanSampleStandardDeviation === null ? "—" : fmt(row.subgroupAnalysis.weightedSubgroupMeanSampleStandardDeviation) + " " + row.unit}</td><td>${row.subgroupAnalysis.available ? fmt(row.subgroupAnalysis.varianceDecomposition.withinGroupSumSquares) + " / " + fmt(row.subgroupAnalysis.varianceDecomposition.betweenGroupSumSquares) : "—"}</td><td>${row.subgroupAnalysis.varianceDecomposition.descriptiveFisherRatio === null ? "—" : fmt(row.subgroupAnalysis.varianceDecomposition.descriptiveFisherRatio)}</td><td>${row.sequenceDiagnostics.largestAbsoluteChange === null ? "—" : fmt(row.sequenceDiagnostics.largestAbsoluteChange.absoluteChange) + " " + row.unit + " (" + fmt(row.sequenceDiagnostics.largestAbsoluteChange.percentChange) + "%; " + row.sequenceDiagnostics.largestAbsoluteChange.fromPosition + "→" + row.sequenceDiagnostics.largestAbsoluteChange.toPosition + ")"}</td><td>${fmt(row.min)} – ${fmt(row.max)}</td><td>${fmt(row.range)} ${row.unit}</td><td>${row.sampleStandardDeviation === null ? "—" : fmt(row.sampleStandardDeviation) + " " + row.unit}</td><td>${row.coefficientOfVariationPercent === null ? "—" : "%" + fmt(row.coefficientOfVariationPercent)}</td><td>${row.uncertaintyPercent === null ? "—" : "%" + fmt(row.uncertaintyPercent)}</td><td>${row.repeatabilityToBoundRatio === null ? "—" : fmt(row.repeatabilityToBoundRatio) + "×"}</td><td>${row.nominalBiasToBoundRatio === null ? "—" : fmt(row.nominalBiasToBoundRatio) + "×"}</td><td>${fmt(row.bias)} ${row.unit}<small> (${fmt(row.biasPercent)}%)</small></td></tr>`).join("")}
        </tbody></table></div>
        <h3>Ölçüm zarfı çapraz doğrulaması</h3>
        <p class="intro">Ölçülen serilerin min–maks aralıkları, ölçüm girilmeyen girdilerde ise tanımlı belirsizlik sınırları kullanılarak 256 köşe yeniden hesaplandı.</p>
        <div class="table-wrap"><table><thead><tr><th>Girdi</th><th>Tanımlı alt–üst</th><th>Ölçülen min–maks</th><th>Tanımlı aralığın dışına taşma</th></tr></thead><tbody>
        ${crossValidation.fieldComparisons.map(item => {
          const field = MEASUREMENT_FIELDS.find(([key]) => key === item.key);
          return `<tr><td>${safe(field[1])}</td><td>${fmt(item.declaredMin)} – ${fmt(item.declaredMax)} ${field[2]}</td><td>${item.measuredCount ? fmt(item.measuredMin) + " – " + fmt(item.measuredMax) + " " + field[2] : "Ölçüm yok"}</td><td>${item.extendsDeclaredRange === null ? "—" : item.extendsDeclaredRange ? "Evet" : "Hayır"}</td></tr>`;
        }).join("")}
        </tbody></table></div>
        <div class="table-wrap"><table><thead><tr><th>Hesaplanan çıktı</th><th>Tanımlı belirsizlik aralığı</th><th>Ölçüm zarfı aralığı</th><th>Aralık dışına taşma</th></tr></thead><tbody>
        ${Object.entries(crossValidation.outputComparisons).map(([key, item]) => {
          const [label, unit] = metricLabels[key];
          return `<tr><td>${label}</td><td>${fmt(item.declaredMin)} – ${fmt(item.declaredMax)} ${unit}</td><td>${fmt(item.min)} – ${fmt(item.max)} ${unit}</td><td>${item.expandsDeclaredRange ? "Evet" : "Hayır"}</td></tr>`;
        }).join("")}
        </tbody></table></div>
        <h3>Ölçüm değişkenliğinin çıktılara hata yayılımı</h3>
        <p class="intro">En az iki tekrarı bulunan ölçüm serilerinin örnek standart sapmaları, nominal girdiler çevresindeki sayısal türevlerle birleştirilir.</p>
        <div class="table-wrap"><table><thead><tr><th>Çıktı</th><th>Nominal</th><th>Bağımsız std. bileşen</th><th>Kovaryans düzeltmesi (%)</th><th>Birleşik std. sonuç</th><th>Bağıl etki</th><th>Girdi</th></tr></thead><tbody>
        ${Object.entries(errorPropagation.outputs).map(([key, item]) => {
          const [label, unit] = metricLabels[key];
          return `<tr><td>${label}</td><td>${fmt(item.nominal)} ${unit}</td><td>${fmt(item.independentStandardUncertainty)} ${unit}</td><td>${item.covarianceAdjustmentPercent === null ? "—" : fmt(item.covarianceAdjustmentPercent)}</td><td>${fmt(item.combinedStandardUncertainty)} ${unit}</td><td>%${fmt(item.relativePercent)}</td><td>${item.contributingInputCount}</td></tr>`;
        }).join("")}
        </tbody></table></div>
        <p class="hint">Kovaryans düzeltmesi, korelasyon terimlerinin bağımsız varyans toplamına göre yüzde farkıdır; pozitif değer artırıcı, negatif değer azaltıcı etkiyi gösterir. Korelasyon girilmemişse sıfırdır.</p>
        <h4>Sayısal türev adım kararlılığı</h4>
        <p class="hint">Merkezî fark türevleri beş bağıl adımda (%0,1'den %0,001'e) karşılaştırılır. Aşağıdaki değer, ardışık adımlar arasındaki en büyük bağıl türev farkıdır; evrensel kabul eşiği veya doğruluk garantisi değildir.</p>
        <div class="table-wrap"><table><thead><tr><th>Çıktı</th><th>En büyük ardışık türev farkı (%)</th><th>Adım sayısı</th></tr></thead><tbody>
        ${Object.entries(errorPropagation.derivativeStability).map(([key, item]) => {
          const [label] = metricLabels[key];
          return `<tr><td>${label}</td><td>${fmt(item.maxAdjacentChangePercent)}</td><td>${item.relativeStepFactors.length}</td></tr>`;
        }).join("")}
        </tbody></table></div>
        <h4>Doğrusal olmayan kontrol – simetrik 2n noktası</h4>
        <p class="hint">Nokta sayısı: \${errorPropagation.nonlinearPointCount}. Bu deterministik kübür yaklaşım, birinci dereceden standart sapmayla karşılaştırma sağlar; dağılımın tam simülasyonu veya mutlak üst/alt sınır değildir.</p>
        <div class="table-wrap"><table><thead><tr><th>Çıktı</th><th>Birinci derece std.</th><th>2n kontrol std.</th><th>Fark (%)</th><th>Kontrol aralığı</th></tr></thead><tbody>
        \${Object.entries(errorPropagation.nonlinearComparison).map(([key, item]) => {
          const [label, unit] = metricLabels[key];
          return \`<tr><td>\${label}</td><td>\${fmt(item.firstOrderStandardDeviation)} \${unit}</td><td>\${fmt(item.standardDeviation)} \${unit}</td><td>\${item.differencePercent === null ? "—" : fmt(item.differencePercent)}</td><td>\${fmt(item.min)} – \${fmt(item.max)} \${unit}</td></tr>\`;
        }).join("")}
        </tbody></table></div>
        <p class="hint">Yöntem: birinci dereceden sayısal hata yayılımı. Korelasyon matrisi girilirse kovaryans terimleri kullanılır; aksi durumda bağımsız girdiler varsayımıyla RSS uygulanır. Yalnızca en az iki tekrarı olan seriler hesaba katılır. Bu yaklaşık gösterge sistematik hata, kalibrasyon, toplam ölçüm belirsizliği veya güven aralığı değildir; girilen korelasyonların kaynağı kullanıcı tarafından doğrulanmalıdır.</p>
        <p class="hint">Çapraz doğrulama, ölçülen örneklerin gözlenen min–maks zarfını deterministik olarak yeniden hesaplar; ölçüm yapılmayan girdilerde kullanıcı belirsizlik aralığını korur. Gözlenen zarfın tanımlı aralığı aşması bir inceleme işaretidir, otomatik hata veya proses uygunluk kararı değildir. Örnek min–maks değerleri gerçek fiziksel sınır, güven aralığı ya da ölçüm belirsizliği bütçesi sayılmaz. Bu sonuçlar istatistiksel kapsama faktörü, kalibrasyon veya makine toleransı üretmez. Nominal fark = ölçüm ortalaması − nominal giriş.</p>`;
      measurementOutput.hidden = false;
    } catch (err) {
      measurementError.textContent = err instanceof Error ? err.message : "Ölçüm raporu oluşturulamadı.";
      measurementError.hidden = false;
    }
  });
  const sensitivityForm = app.querySelector("#drafting-sensitivity-form");
  const sensitivityError = app.querySelector("#drafting-sensitivity-error");
  const sensitivityOutput = app.querySelector("#drafting-sensitivity-result");
  sensitivityForm.addEventListener("submit", event => {
    event.preventDefault(); sensitivityError.hidden = true; sensitivityOutput.hidden = true;
    try {
      const result = calculateDraftingSensitivity(engine, Object.fromEntries(new FormData(sensitivityForm).entries()));
      const range = (key, unit) => `${fmt(result.ranges[key].min)} – ${fmt(result.ranges[key].max)} ${unit}`;
      sensitivityOutput.innerHTML = `
       <div class="result-heading"><div><p class="eyebrow">BELİRSİZLİK ANALİZİ</p><h3>Teorik sonuç aralıkları</h3></div><span class="pill">256 köşe hesabı</span></div>
       <div class="results-grid">
        <article class="metric"><span>Nominal toplam çekim</span><strong>${fmt(result.nominalTotalDraft)} kat</strong></article>
        <article class="metric"><span>Toplam çekim aralığı</span><strong>${range("totalDraft","kat")}</strong></article>
        <article class="metric"><span>Doğrusal yoğunluk çekim aralığı</span><strong>${range("linearDraft","kat")}</strong></article>
        <article class="metric"><span>Teorik çıkış tex aralığı</span><strong>${range("theoreticalOutputTex","tex")}</strong></article>
        <article class="metric"><span>Fitil giriş kütle akışı aralığı (tek uç)</span><strong>${range("inputMassFlowKgPerHourPerEnd","kg/saat")}</strong></article>
        <article class="metric"><span>İplik çıkış kütle akışı aralığı (tek uç)</span><strong>${range("outputMassFlowKgPerHourPerEnd","kg/saat")}</strong></article>
       </div>
       <h4>Tek değişkenli duyarlılık katkısı</h4>
       <p class="hint">Her satırda yalnızca ilgili girdi alt/üst sınırına alınır; diğer yedi girdi nominal tutulur. Sıralama teorik çıkış tex aralığının mutlak genişliğine göredir.</p>
       <div class="table-wrap"><table><thead><tr><th>Girdi</th><th>Belirsizlik</th><th>Toplam çekim aralığı (kat)</th><th>Çıkış tex aralığı</th><th>Çıkış tex genişliği</th></tr></thead><tbody>
       ${result.sensitivities.map(item => {
         const d = item.metrics.theoreticalOutputTex;
         const t = item.metrics.totalDraft;
         return `<tr><td>${safe(item.label)}</td><td>${fmt(item.uncertaintyPercent)}%</td><td>${fmt(t.low)} – ${fmt(t.high)}</td><td>${fmt(d.low)} – ${fmt(d.high)} tex</td><td>${fmt(d.span)} tex${d.relativeSpanPercent === null ? "" : ` · %${fmt(d.relativeSpanPercent)}`}</td></tr>`;
       }).join("")}
       </tbody></table></div>
       <p class="hint">Tek değişkenli aralık genişlikleri birbirine eklenemez ve istatistiksel varyans katkısı değildir. Bunlar, seçilen kullanıcı belirsizlikleri altında girdilerin tek tek matematiksel etkisini gösterir. Kullanılan bağıl belirsizlikler: tex %${fmt(result.uncertainty.texPercent)}, çap %${fmt(result.uncertainty.diameterPercent)}, devir %${fmt(result.uncertainty.rpmPercent)}. 256 köşe sonucu deterministik sınır analizidir; istatistiksel güven aralığı değildir. Kayma, apron etkisi, lif davranışı ve makine limitleri modellenmez.</p>`;
      sensitivityOutput.hidden = false;
    } catch (err) {
      sensitivityError.textContent = err instanceof Error ? err.message : "Hassasiyet hesabı yapılamadı.";
      sensitivityError.hidden = false;
    }
  });


}
