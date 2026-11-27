import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
import { ringPackageAnnularVolumeM3, ringPackageCapacityKg, ringPackageFillPercent } from "../src/core/ring-package-geometry-calculations.js";

test("annular package envelope volume uses measured millimetre dimensions", () => {
  const input = { outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 150 };
  const expected = Math.PI / 4 * (200 ** 2 - 80 ** 2) * 150 / 1_000_000_000;
  assert.ok(Math.abs(ringPackageAnnularVolumeM3(input) - expected) < 1e-12);
});

test("apparent capacity uses only explicitly entered apparent bulk density", () => {
  const input = { outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 150, apparentBulkDensityKgM3: 350 };
  const result = ringPackageCapacityKg(input);
  assert.equal(result.apparentBulkDensityKgM3, 350);
  assert.ok(Math.abs(result.estimatedCapacityKg - result.volumeM3 * 350) < 1e-12);
});

test("measured fill percentage is not clamped when assumptions imply over 100 percent", () => {
  const input = { outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 150, apparentBulkDensityKgM3: 350, measuredNetYarnMassKg: 20 };
  const result = ringPackageFillPercent(input);
  assert.ok(result.estimatedFillPercent > 100);
  assert.equal(result.measuredNetYarnMassKg, 20);
});

test("package geometry rejects invalid dimensions, density and mass", () => {
  assert.throws(() => ringPackageAnnularVolumeM3({ outerDiameterMm: 80, coreDiameterMm: 80, usableWidthMm: 150 }));
  assert.throws(() => ringPackageAnnularVolumeM3({ outerDiameterMm: 80, coreDiameterMm: 100, usableWidthMm: 150 }));
  assert.throws(() => ringPackageAnnularVolumeM3({ outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 0 }));
  assert.throws(() => ringPackageCapacityKg({ outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 150, apparentBulkDensityKgM3: 0 }));
  assert.throws(() => ringPackageFillPercent({ outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 150, apparentBulkDensityKgM3: 350, measuredNetYarnMassKg: 0 }));
});

test("all three package geometry calculations are registered in the canonical engine", () => {
  const engine = createRieterRingCalculationEngine();
  assert.equal(engine.list().length, 112);
  const dimensions = { outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 150 };
  const capacityInputs = { ...dimensions, apparentBulkDensityKgM3: 350 };
  const fillInputs = { ...capacityInputs, measuredNetYarnMassKg: 2 };
  assert.equal(engine.run("ring.package.annular-envelope-volume", dimensions).value, ringPackageAnnularVolumeM3(dimensions));
  assert.equal(engine.run("ring.package.apparent-capacity", capacityInputs).value, ringPackageCapacityKg(capacityInputs).estimatedCapacityKg);
  assert.equal(engine.run("ring.package.measured-fill-percent", fillInputs).value, ringPackageFillPercent(fillInputs).estimatedFillPercent);
  assert.equal(engine.has("ring.energy.specific"), false);
});

test("package geometry rejects overflowed and underflowed derived values", () => {
  assert.throws(() => ringPackageAnnularVolumeM3({ outerDiameterMm: Number.MAX_VALUE, coreDiameterMm: 1, usableWidthMm: 1000 }));
  assert.throws(() => ringPackageCapacityKg({ outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 1_000_000, apparentBulkDensityKgM3: Number.MAX_VALUE }));
  assert.throws(() => ringPackageFillPercent({ outerDiameterMm: 200, coreDiameterMm: 80, usableWidthMm: 150, apparentBulkDensityKgM3: 350, measuredNetYarnMassKg: Number.MAX_VALUE }));
});
