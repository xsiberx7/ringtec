import test from "node:test";
import assert from "node:assert/strict";
import {
  getRieterCompactRingMachineReference,
  listRieterCompactRingMachineReferences
} from "../src/core/rieter-machine-reference-catalog.js";
import { validateRieterRingContext } from "../src/core/rieter-ring-context.js";

test("K46 and K48 are reference-only compact technology variants inside Rieter RING family", () => {
  const models = listRieterCompactRingMachineReferences();
  assert.deepEqual(models.map(({ model }) => model), ["K 46", "K 48"]);
  for (const model of models) {
    assert.equal(model.manufacturer, "Rieter");
    assert.equal(model.machineFamily, "RING");
    assert.equal(model.technology, "compact");
    assert.equal(validateRieterRingContext({
      manufacturer: model.manufacturer,
      machineFamily: model.machineFamily,
      model: model.model
    }).machineFamily, "RING");
  }
});

test("K46 catalog data retains its third-party hosting and limited authority", () => {
  const k46 = getRieterCompactRingMachineReference("k46");
  assert.ok(k46);
  const catalog = k46.sourceRecords.find(({ id }) => id === "k46-catalog");
  assert.equal(catalog.sourceType, "manufacturer-catalog-third-party-hosted");
  assert.match(catalog.authorityNote, /machine-specific original documentation/);
  assert.ok(catalog.specifications.some(({ key, value }) => key === "spindleSpeed" && value === 25000));
  assert.ok(k46.sourceRecords.some(({ sourceType }) => sourceType === "manufacturer-official-case-study"));
});

test("K48 product page and V6 brochure remain separate source records", () => {
  const k48 = getRieterCompactRingMachineReference("K 48");
  assert.ok(k48);
  const product = k48.sourceRecords.find(({ id }) => id === "k48-product-page");
  const brochure = k48.sourceRecords.find(({ id }) => id === "k48-brochure-v6-tr");
  assert.ok(product && brochure);
  assert.equal(product.specifications.find(({ key }) => key === "mechanicalDraft").value, "8–120");
  assert.equal(brochure.specifications.find(({ key }) => key === "mechanicalDraft").value, "8–130");
  assert.equal(brochure.revision, "V6, Turkish");
  assert.equal(product.specifications.find(({ key }) => key === "maximumSpindles").value, 1824);
  assert.equal(product.specifications.find(({ key }) => key === "rawMaterialRange").value, "Cotton >27 mm; man-made fibers and blends up to 51 mm");
  assert.equal(product.specifications.find(({ key }) => key === "spindleSpeed").value, 28000);
  assert.equal(product.specifications.find(({ key }) => key === "deliverySpeed").value, 40);
  assert.ok(product.equipmentNotes.some(note => note.includes("Detect air-guide element")));
  assert.ok(product.equipmentNotes.some(note => note.includes("90-second cycle")));
  assert.ok(product.equipmentNotes.some(note => note.includes("12% faster cop transport")));
  assert.equal(product.specifications.some(({ key }) => key === "maximumSpindlesAt75mmGauge"), false);
  assert.equal(brochure.specifications.find(({ key }) => key === "maximumSpindlesAt70mmGauge").value, 1824);
  assert.equal(brochure.specifications.find(({ key }) => key === "maximumSpindlesAt75mmGauge").value, 1632);
  assert.equal(brochure.specifications.find(({ key }) => key === "spindlesPerSection").value, 48);
  assert.equal(brochure.specifications.find(({ key }) => key === "ringDiametersAt70mmGauge").value, "34 / 36 / 38 / 40 / 42 / 45");
  assert.equal(brochure.specifications.find(({ key }) => key === "tubeLengthAt75mmGauge").value, "220–250");
  assert.equal(brochure.specifications.find(({ key }) => key === "machineWidthAtSpindleCenter").value, 660);
  assert.equal(brochure.specifications.find(({ key }) => key === "machineWidthDofferRetracted").value, 1062);
  assert.equal(brochure.specifications.find(({ key }) => key === "machineWidthDofferExtended").value, 1380);
  assert.equal(brochure.specifications.find(({ key }) => key === "machineWidthWithROBOSpin").value, 1586);
  assert.match(brochure.specifications.find(({ key }) => key === "machineWidthWithROBOSpin").qualification, /optional ROBOspin/);
});

test("catalog records and nested technical references are immutable", () => {
  const k48 = getRieterCompactRingMachineReference("K48");
  assert.ok(Object.isFrozen(k48));
  assert.ok(Object.isFrozen(k48.sourceRecords));
  assert.ok(Object.isFrozen(k48.sourceRecords[0].specifications));
  assert.throws(() => { k48.model = "changed"; }, TypeError);
});

test("unknown models are not guessed or silently mapped", () => {
  assert.equal(getRieterCompactRingMachineReference("K 99"), null);
  assert.throws(() => getRieterCompactRingMachineReference("  "));
  assert.throws(() => getRieterCompactRingMachineReference(null));
});


test("K46 official case-study evidence is separated from unverified machine limits", () => {
  const k46 = getRieterCompactRingMachineReference("K46");
  assert.ok(k46);
  assert.equal(k46.machineFamily, "RING");
  assert.equal(k46.technology, "compact");
  assert.equal(k46.referenceStatus, "PARTIAL_SOURCE_DATA");
  const story = k46.sourceRecords.find(({ id }) => id === "k46-rieter-case-study-2025");
  assert.ok(story);
  assert.equal(story.specifications.find(({ key }) => key === "documentedShortBalloonUpgradeSpindleSpeedBefore").value, 21800);
  assert.equal(story.specifications.find(({ key }) => key === "documentedShortBalloonUpgradeSpindleSpeedAfter").value, 22300);
  assert.equal(story.specifications.find(({ key }) => key === "documentedProductionIncrease").value, 2.5);
  assert.ok(k46.engineeringLimitations.some(note => note.includes("Do not enable K 46")));
  assert.equal(story.specifications.some(({ key }) => key === "maximumSpindles"), false);
});


test("K46 official HPS 25 component evidence is not promoted to a machine operating limit", () => {
  const k46 = getRieterCompactRingMachineReference("K46");
  const hps = k46.sourceRecords.find(({ id }) => id === "k46-rieter-hps25-spindle-brochure");
  assert.ok(hps);
  assert.equal(hps.sourceType, "manufacturer-official-component-brochure");
  assert.ok(hps.evidenceScope.includes("not proof"));
  assert.equal(hps.specifications.find(({ key }) => key === "spindleMaximumSpeed").value, 25000);
  assert.match(hps.specifications.find(({ key }) => key === "spindleMaximumSpeed").qualification, /not a K 46 machine limit/);
  assert.ok(hps.equipmentNotes.some(note => note.includes("compatibility table includes K 46")));
  assert.ok(k46.engineeringLimitations.some(note => note.includes("does not prove installed spindle identity")));
});


test("K48 current Turkish product-page record retains its distinct draft range", () => {
  const k48 = getRieterCompactRingMachineReference("K 48");
  const product = k48.sourceRecords.find(({ id }) => id === "k48-product-page");
  const brochure = k48.sourceRecords.find(({ id }) => id === "k48-brochure-v6-tr");
  assert.equal(product.title, "Kompakt İplik Makinası K 48");
  assert.equal(product.accessedAt, "2026-11-27");
  assert.match(product.url, /rieter.com\/tr\//);
  assert.equal(product.specifications.find(({ key }) => key === "mechanicalDraft").value, "8–120");
  assert.equal(brochure.specifications.find(({ key }) => key === "mechanicalDraft").value, "8–130");
});
