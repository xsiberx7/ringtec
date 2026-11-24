import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateFormula, listFormulaIds } from '../../../src/core/formula-engine.mjs';

test('formula catalog contains supported candidates', () => {
  assert.deepEqual(listFormulaIds(), [
    'fabric_mass_candidate',
    'fabric_area_candidate',
    'fabric_roll_length_candidate',
    'fabric_width_conversion_candidate',
    'fabric_gsm_candidate',
    'yarn_length_candidate',
    'count_conversion',
    'elastane_core_candidate',
    'ring_production_candidate',
    'inventory_feasibility_candidate',
    'denier_conversion',
    'twist_conversion',
    'blend_mass_candidate',
    'fabric_shrinkage_candidate',
    'moisture_regain_candidate',
    'fiber_blend_candidate',
    'yarn_blend_cost_candidate',
    'cotton_ne_length_candidate',
    'fabric_dimensions_mass_candidate',
    'fabric_shrinkage_mass_candidate',
    'woven_fabric_yarn_mass_candidate',
    'knit_fabric_yarn_mass_candidate',
    'yarn_linear_density_conversion_candidate',
    'yarn_twist_factor_candidate',
    'yarn_twist_contraction_candidate',
    'yarn_twist_direction_candidate'
  ]);
});

test('count conversion calculates cotton Ne to Nm and Tex', () => {
  const r = evaluateFormula('count_conversion', { ne: 20 });
  assert.equal(r.outputs.Nm, 33.86);
  assert.equal(r.outputs.Tex, 29.525);
  assert.equal(r.status, 'engineering_candidate');
});

test('invalid and unknown formula inputs are rejected', () => {
  assert.throws(() => evaluateFormula('count_conversion', { ne: 0 }));
  assert.throws(() => evaluateFormula('count_conversion', { ne: Infinity }));
  assert.throws(() => evaluateFormula('missing_formula'));
});

test('ring estimate rejects efficiency above 100 percent', () => {
  assert.throws(() => evaluateFormula('ring_production_candidate', {
    spindles: 1000, deliveryMMin: 20, totalTex: 20, hours: 8, efficiencyPct: 101
  }));
});

test('elastane feasibility rejects invalid percent', () => {
  assert.throws(() => evaluateFormula('inventory_feasibility_candidate', {
    availableElastaneKg: 10, elastanePercent: 100
  }));
});


test('ring production candidate provides deterministic theoretical and net estimate', () => {
  const r = evaluateFormula('ring_production_candidate', {
    spindles: 1000, deliveryMMin: 20, totalTex: 20, hours: 8, efficiencyPct: 75
  });
  assert.equal(r.outputs.theoreticalKg, 192);
  assert.equal(r.outputs.estimatedNetKg, 144);
  assert.equal(r.status, 'engineering_candidate');
  assert.ok(r.warnings.length > 0);
});

test('zero available elastane is handled without producing feasible yarn mass', () => {
  const r = evaluateFormula('inventory_feasibility_candidate', {
    availableElastaneKg: 0, elastanePercent: 2
  });
  assert.equal(r.outputs.theoreticalYarnKg, 0);
  assert.equal(r.outputs.elastaneKgPer1000KgYarn, 20);
});


test('theoretical yarn length uses mass and tex', () => {
  const r = evaluateFormula('yarn_length_candidate', { massKg: 25, tex: 20 });
  assert.equal(r.outputs.lengthKm, 1250);
  assert.equal(r.outputs.lengthM, 1250000);
  assert.ok(r.assumptions.length > 0);
});


test('fabric GSM candidate calculates mass per area', () => {
  const r = evaluateFormula('fabric_gsm_candidate', { massGrams: 12, areaM2: 0.25 });
  assert.equal(r.outputs.gsm, 48);
  assert.ok(r.warnings.length > 0);
});

test('fabric GSM candidate rejects zero area', () => {
  assert.throws(() => evaluateFormula('fabric_gsm_candidate', { massGrams: 12, areaM2: 0 }));
});


test('fabric width candidate converts centimeters to meters and inches', () => {
  const r = evaluateFormula('fabric_width_conversion_candidate', { widthCm: 150 });
  assert.equal(r.outputs.widthM, 1.5);
  assert.equal(r.outputs.widthInches, 150 / 2.54);
});

test('fabric width candidate rejects nonpositive width', () => {
  assert.throws(() => evaluateFormula('fabric_width_conversion_candidate', { widthCm: -1 }));
});


test('theoretical fabric roll length uses mass, GSM and width', () => {
  const r = evaluateFormula('fabric_roll_length_candidate', { massKg: 10, gsm: 200, widthM: 1.5 });
  assert.equal(r.outputs.theoreticalLengthM, 33.333333333333336);
});

test('fabric roll length candidate rejects invalid width', () => {
  assert.throws(() => evaluateFormula('fabric_roll_length_candidate', { massKg: 10, gsm: 200, widthM: 0 }));
});


test('theoretical fabric area uses mass and GSM', () => {
  const r = evaluateFormula('fabric_area_candidate', { massKg: 10, gsm: 200 });
  assert.equal(r.outputs.theoreticalAreaM2, 50);
});

test('fabric area candidate rejects zero GSM', () => {
  assert.throws(() => evaluateFormula('fabric_area_candidate', { massKg: 10, gsm: 0 }));
});


test('theoretical fabric mass uses area and GSM', () => {
  const r = evaluateFormula('fabric_mass_candidate', { areaM2: 50, gsm: 200 });
  assert.equal(r.outputs.theoreticalMassKg, 10);
  assert.equal(r.status, 'engineering_candidate');
});

test('fabric mass candidate rejects zero area', () => {
  assert.throws(() => evaluateFormula('fabric_mass_candidate', { areaM2: 0, gsm: 200 }));
});


test('numeric inputs reject coercion and ring scenario accepts zero efficiency only with integer spindles', () => {
  assert.throws(() => evaluateFormula('count_conversion', { ne: '20' }));
  assert.throws(() => evaluateFormula('count_conversion', { ne: true }));
  assert.throws(() => evaluateFormula('ring_production_candidate', {
    spindles: 1000.5, deliveryMMin: 20, totalTex: 20, hours: 8, efficiencyPct: 75
  }));
  const stoppedScenario = evaluateFormula('ring_production_candidate', {
    spindles: 1000, deliveryMMin: 20, totalTex: 20, hours: 8, efficiencyPct: 0
  });
  assert.equal(stoppedScenario.outputs.estimatedNetKg, 0);
});

test('fabric shrinkage candidate calculates independent dimensional and area changes', () => {
  const r = evaluateFormula('fabric_shrinkage_candidate', {
    initialLengthM: 10, initialWidthM: 2, lengthShrinkagePct: 5, widthShrinkagePct: 3
  });
  assert.equal(r.outputs.theoreticalFinalLengthM, 9.5);
  assert.equal(r.outputs.theoreticalFinalWidthM, 1.94);
  assert.equal(r.outputs.initialAreaM2, 20);
  assert.equal(r.outputs.theoreticalFinalAreaM2, 18.43);
  assert.ok(r.outputs.areaChangePct < 0);
  assert.ok(r.warnings.length);
});
test('fabric shrinkage candidate rejects invalid dimensional inputs and percentages', () => {
  assert.throws(() => evaluateFormula('fabric_shrinkage_candidate', {initialLengthM:0,initialWidthM:2,lengthShrinkagePct:5,widthShrinkagePct:3}));
  assert.throws(() => evaluateFormula('fabric_shrinkage_candidate', {initialLengthM:10,initialWidthM:2,lengthShrinkagePct:100,widthShrinkagePct:3}));
});


test('moisture regain and moisture content use distinct textile mass bases', () => {
  const r = evaluateFormula('moisture_regain_candidate', { conditionedMassKg: 1.08, dryMassKg: 1 });
  assert.ok(Math.abs(r.outputs.moistureMassKg - 0.08) < 1e-12);
  assert.ok(Math.abs(r.outputs.moistureRegainPct - 8) < 1e-12);
  assert.ok(Math.abs(r.outputs.moistureContentPct - (100 * 0.08 / 1.08)) < 1e-12);
});
test('moisture regain rejects conditioned mass below dry mass', () => {
  assert.throws(() => evaluateFormula('moisture_regain_candidate', { conditionedMassKg: 0.9, dryMassKg: 1 }));
});


test('blend mass candidate separates component and remainder masses', () => {
  const r = evaluateFormula('blend_mass_candidate', { totalKg: 250, percent: 35 });
  assert.equal(r.outputs.componentKg, 87.5);
  assert.equal(r.outputs.remainderKg, 162.5);
});
test('blend mass candidate rejects percentages outside zero to one hundred', () => {
  assert.throws(() => evaluateFormula('blend_mass_candidate', { totalKg: 250, percent: 0 }));
  assert.throws(() => evaluateFormula('blend_mass_candidate', { totalKg: 250, percent: 100.1 }));
});

 
test('three-fiber blend candidate calculates component masses', () => {
  const r = evaluateFormula('fiber_blend_candidate', { totalKg: 100, cottonPct: 60, polyesterPct: 35, elastanePct: 5 });
  assert.equal(r.outputs.cottonKg, 60);
  assert.equal(r.outputs.polyesterKg, 35);
  assert.equal(r.outputs.elastaneKg, 5);
  assert.equal(r.outputs.totalPct, 100);
});
test('three-fiber blend candidate requires percentages to total one hundred', () => {
  assert.throws(() => evaluateFormula('fiber_blend_candidate', { totalKg: 100, cottonPct: 60, polyesterPct: 30, elastanePct: 5 }));
  assert.throws(() => evaluateFormula('fiber_blend_candidate', { totalKg: 100, cottonPct: -1, polyesterPct: 96, elastanePct: 5 }));
});

test('yarn blend cost candidate calculates component and total costs', () => {
  const r = evaluateFormula('yarn_blend_cost_candidate', {
    totalKg: 100, cottonPct: 60, polyesterPct: 35, elastanePct: 5,
    cottonPricePerKg: 2, polyesterPricePerKg: 1.5, elastanePricePerKg: 8,
    processingCostPerKg: 0.5
  });
  assert.equal(r.outputs.cottonKg, 60);
  assert.equal(r.outputs.polyesterKg, 35);
  assert.equal(r.outputs.elastaneKg, 5);
  assert.equal(r.outputs.materialCost, 212.5);
  assert.equal(r.outputs.processingCost, 50);
  assert.equal(r.outputs.totalCost, 262.5);
  assert.equal(r.outputs.estimatedCostPerKg, 2.625);
});
test('yarn blend cost candidate rejects incomplete blend and negative prices', () => {
  assert.throws(() => evaluateFormula('yarn_blend_cost_candidate', {
    totalKg: 100, cottonPct: 60, polyesterPct: 35, elastanePct: 0,
    cottonPricePerKg: 2, polyesterPricePerKg: 1, elastanePricePerKg: 8, processingCostPerKg: 0.5
  }));
  assert.throws(() => evaluateFormula('yarn_blend_cost_candidate', {
    totalKg: 100, cottonPct: 60, polyesterPct: 35, elastanePct: 5,
    cottonPricePerKg: -2, polyesterPricePerKg: 1, elastanePricePerKg: 8, processingCostPerKg: 0.5
  }));
});

test('cotton Ne length candidate converts count and estimates length', () => {
  const r = evaluateFormula('cotton_ne_length_candidate', { ne: 20, massKg: 1 });
  assert.equal(r.outputs.Nm, 33.86);
  assert.equal(r.outputs.Tex, 29.525);
  assert.equal(r.outputs.dtex, 295.25);
  assert.ok(Math.abs(r.outputs.lengthKm - (1000 / 29.525)) < 1e-12);
  assert.ok(Math.abs(r.outputs.lengthM - (1000000 / 29.525)) < 1e-9);
});
test('cotton Ne length candidate rejects zero mass and count', () => {
  assert.throws(() => evaluateFormula('cotton_ne_length_candidate', { ne: 0, massKg: 1 }));
  assert.throws(() => evaluateFormula('cotton_ne_length_candidate', { ne: 20, massKg: 0 }));
});

test('fabric dimensions mass candidate calculates area and theoretical mass', () => {
  const r = evaluateFormula('fabric_dimensions_mass_candidate', { widthM: 1.8, lengthM: 50, gsm: 180 });
  assert.equal(r.outputs.areaM2, 90);
  assert.equal(r.outputs.theoreticalMassGrams, 16200);
  assert.equal(r.outputs.theoreticalMassKg, 16.2);
});
test('fabric dimensions mass candidate rejects non-positive dimensions and gsm', () => {
  assert.throws(() => evaluateFormula('fabric_dimensions_mass_candidate', { widthM: 0, lengthM: 50, gsm: 180 }));
  assert.throws(() => evaluateFormula('fabric_dimensions_mass_candidate', { widthM: 1.8, lengthM: -1, gsm: 180 }));
  assert.throws(() => evaluateFormula('fabric_dimensions_mass_candidate', { widthM: 1.8, lengthM: 50, gsm: 0 }));
});

test('fabric shrinkage mass candidate recalculates area and gsm at constant mass', () => {
  const r = evaluateFormula('fabric_shrinkage_mass_candidate', {
    initialWidthM: 2, initialLengthM: 10, initialGsm: 200,
    widthShrinkagePct: 5, lengthShrinkagePct: 10
  });
  assert.equal(r.outputs.initialAreaM2, 20);
  assert.equal(r.outputs.initialMassKg, 4);
  assert.equal(r.outputs.theoreticalFinalWidthM, 1.9);
  assert.equal(r.outputs.theoreticalFinalLengthM, 9);
  assert.ok(Math.abs(r.outputs.theoreticalFinalAreaM2 - 17.1) < 1e-12);
  assert.ok(Math.abs(r.outputs.theoreticalFinalGsm - (4000 / 17.1)) < 1e-10);
});
test('fabric shrinkage mass candidate rejects invalid shrinkage and dimensions', () => {
  assert.throws(() => evaluateFormula('fabric_shrinkage_mass_candidate', {
    initialWidthM: 2, initialLengthM: 10, initialGsm: 200,
    widthShrinkagePct: 100, lengthShrinkagePct: 10
  }));
  assert.throws(() => evaluateFormula('fabric_shrinkage_mass_candidate', {
    initialWidthM: 2, initialLengthM: 10, initialGsm: 200,
    widthShrinkagePct: -1, lengthShrinkagePct: 10
  }));
});

test('woven fabric yarn mass candidate estimates warp, weft and theoretical GSM', () => {
  const r = evaluateFormula('woven_fabric_yarn_mass_candidate', {
    areaM2: 10, warpEndsPerCm: 30, weftPicksPerCm: 25,
    warpTex: 20, weftTex: 24, warpCrimpPct: 8, weftCrimpPct: 5
  });
  assert.ok(Math.abs(r.outputs.warpMassKg - 0.648) < 1e-12);
  assert.ok(Math.abs(r.outputs.weftMassKg - 0.63) < 1e-12);
  assert.ok(Math.abs(r.outputs.totalYarnMassKg - 1.278) < 1e-12);
  assert.ok(Math.abs(r.outputs.theoreticalGsm - 127.8) < 1e-12);
});
test('woven fabric yarn mass candidate rejects invalid density, tex and crimp', () => {
  const base = { areaM2: 10, warpEndsPerCm: 30, weftPicksPerCm: 25, warpTex: 20, weftTex: 24, warpCrimpPct: 8, weftCrimpPct: 5 };
  assert.throws(() => evaluateFormula('woven_fabric_yarn_mass_candidate', { ...base, warpTex: 0 }));
  assert.throws(() => evaluateFormula('woven_fabric_yarn_mass_candidate', { ...base, weftPicksPerCm: -1 }));
  assert.throws(() => evaluateFormula('woven_fabric_yarn_mass_candidate', { ...base, warpCrimpPct: -1 }));
});

test('knitted fabric yarn mass candidate calculates loop count, yarn length and GSM', () => {
  const r = evaluateFormula('knit_fabric_yarn_mass_candidate', {
    areaM2: 1, walesPerCm: 12, coursesPerCm: 18,
    stitchLengthMm: 2.8, yarnTex: 20
  });
  assert.equal(r.outputs.loopCount, 2160000);
  assert.equal(r.outputs.yarnLengthM, 6048);
  assert.ok(Math.abs(r.outputs.yarnMassKg - 0.12096) < 1e-12);
  assert.ok(Math.abs(r.outputs.theoreticalGsm - 120.96) < 1e-10);
});
test('knitted fabric yarn mass candidate rejects non-positive structural inputs', () => {
  const base = { areaM2: 1, walesPerCm: 12, coursesPerCm: 18, stitchLengthMm: 2.8, yarnTex: 20 };
  assert.throws(() => evaluateFormula('knit_fabric_yarn_mass_candidate', { ...base, stitchLengthMm: 0 }));
  assert.throws(() => evaluateFormula('knit_fabric_yarn_mass_candidate', { ...base, coursesPerCm: -1 }));
  assert.throws(() => evaluateFormula('knit_fabric_yarn_mass_candidate', { ...base, yarnTex: 0 }));
});

test('Tex-based yarn linear density conversion uses consistent canonical factors', () => {
  const r = evaluateFormula('yarn_linear_density_conversion_candidate', { tex: 20 });
  assert.equal(r.outputs.tex, 20);
  assert.equal(r.outputs.denier, 180);
  assert.equal(r.outputs.dtex, 200);
  assert.equal(r.outputs.nm, 50);
  assert.equal(r.outputs.cottonNe, 29.525);
  assert.equal(r.status, 'engineering_candidate');
});

test('Tex-based yarn linear density conversion rejects non-positive and non-finite input', () => {
  assert.throws(() => evaluateFormula('yarn_linear_density_conversion_candidate', { tex: 0 }));
  assert.throws(() => evaluateFormula('yarn_linear_density_conversion_candidate', { tex: -20 }));
  assert.throws(() => evaluateFormula('yarn_linear_density_conversion_candidate', { tex: Infinity }));
});

test('yarn twist factor converts TPM to TPI and calculates metric factor', () => {
  const r = evaluateFormula('yarn_twist_factor_candidate', { tex: 20, tpm: 800 });
  assert.equal(r.outputs.tex, 20);
  assert.equal(r.outputs.tpm, 800);
  assert.ok(Math.abs(r.outputs.tpi - 20.32) < 1e-10);
  assert.ok(Math.abs(r.outputs.metricTwistFactor - 3.5777087639996634) < 1e-12);
  assert.equal(r.status, 'engineering_candidate');
});

test('yarn twist factor rejects non-positive inputs', () => {
  assert.throws(() => evaluateFormula('yarn_twist_factor_candidate', { tex: 0, tpm: 800 }));
  assert.throws(() => evaluateFormula('yarn_twist_factor_candidate', { tex: 20, tpm: -1 }));
  assert.throws(() => evaluateFormula('yarn_twist_factor_candidate', { tex: 20, tpm: Infinity }));
});

test('yarn twist contraction conserves theoretical mass and increases effective Tex', () => {
  const r = evaluateFormula('yarn_twist_contraction_candidate', {
    initialLengthM: 1000, tex: 20, contractionPct: 5
  });
  assert.equal(r.outputs.finalLengthM, 950);
  assert.equal(r.outputs.theoreticalMassGrams, 20);
  assert.ok(Math.abs(r.outputs.effectiveTex - 21.05263157894737) < 1e-12);
  assert.equal(r.outputs.lengthChangeM, -50);
  assert.equal(r.status, 'engineering_candidate');
});

test('yarn twist contraction rejects impossible contraction and invalid measurements', () => {
  const base = { initialLengthM: 1000, tex: 20, contractionPct: 5 };
  assert.throws(() => evaluateFormula('yarn_twist_contraction_candidate', { ...base, contractionPct: 100 }));
  assert.throws(() => evaluateFormula('yarn_twist_contraction_candidate', { ...base, contractionPct: -1 }));
  assert.throws(() => evaluateFormula('yarn_twist_contraction_candidate', { ...base, initialLengthM: 0 }));
  assert.throws(() => evaluateFormula('yarn_twist_contraction_candidate', { ...base, tex: Infinity }));
});

test('yarn twist factor remains independently dispatched from linear density conversion', () => {
  const r = evaluateFormula('yarn_twist_factor_candidate', { tex: 20, tpm: 800 });
  assert.equal(r.outputs.tpm, 800);
  assert.ok(Math.abs(r.outputs.tpi - 20.32) < 1e-10);
  assert.ok(Math.abs(r.outputs.metricTwistFactor - 3.5777087639996634) < 1e-12);
  assert.equal(r.outputs.denier, undefined);
});

test('yarn twist contraction dispatch returns length and conserved mass outputs', () => {
  const r = evaluateFormula('yarn_twist_contraction_candidate', {
    initialLengthM: 1000, tex: 20, contractionPct: 5
  });
  assert.equal(r.outputs.finalLengthM, 950);
  assert.equal(r.outputs.theoreticalMassGrams, 20);
  assert.ok(Math.abs(r.outputs.effectiveTex - 20 / 0.95) < 1e-12);
  assert.equal(r.outputs.tpm, undefined);
});

test('S/Z twist direction returns signed TPM with explicit direction', () => {
  const s = evaluateFormula('yarn_twist_direction_candidate', { direction: 'S', tpm: 800 });
  const z = evaluateFormula('yarn_twist_direction_candidate', { direction: 'Z', tpm: 800 });
  assert.equal(s.outputs.signedTpm, 800);
  assert.equal(z.outputs.signedTpm, -800);
  assert.equal(s.outputs.direction, 'S');
  assert.equal(z.outputs.direction, 'Z');
  assert.throws(() => evaluateFormula('yarn_twist_direction_candidate', { direction: 'X', tpm: 800 }));
  assert.throws(() => evaluateFormula('yarn_twist_direction_candidate', { direction: 'S', tpm: 0 }));
});
