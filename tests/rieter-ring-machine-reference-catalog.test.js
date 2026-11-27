import test from "node:test";
import assert from "node:assert/strict";
import {
  getRieterRingMachineReference,
  listRieterRingMachineReferences
} from "../src/core/rieter-ring-machine-reference-catalog.js";
import { validateRieterRingContext } from "../src/core/rieter-ring-context.js";

test("G38 remains a Rieter RING machine even with optional compacting devices", () => {
  const [g38] = listRieterRingMachineReferences();
  assert.equal(g38.model, "G 38");
  assert.equal(g38.machineFamily, "RING");
  assert.equal(g38.technology, "ring");
  assert.deepEqual(g38.optionalCapabilities.compactingDevices, [
    "COMPACTdrum", "COMPACTapron", "COMPACTeasy"
  ]);
  assert.equal(validateRieterRingContext({
    manufacturer: "Rieter",
    machineFamily: "RING",
    model: "G 38"
  }).machineFamily, "RING");
});

test("G38 FE and SE source-page specifications are not merged", () => {
  const g38 = getRieterRingMachineReference("g38");
  const product = g38.sourceRecords.find(({ id }) => id === "g38-product-page");
  const fe = product.variants.find(({ id }) => id === "FE");
  const se = product.variants.find(({ id }) => id === "SE");
  assert.equal(fe.specifications.find(({ key }) => key === "yarnCount").value, "4.5–160");
  assert.equal(se.specifications.find(({ key }) => key === "yarnCount").value, "6.5–160");
  assert.equal(fe.specifications.find(({ key }) => key === "twistRange").value, "200–3000");
  assert.equal(se.specifications.find(({ key }) => key === "twistRange").value, "400–3000");
  assert.equal(se.specifications.some(({ key }) => key === "variospinDraft"), false);
  assert.equal(product.specifications.find(({ key }) => key === "spindleSpeed").value, 28000);
  assert.equal(product.specifications.find(({ key }) => key === "deliverySpeed").value, 40);
  assert.equal(product.url.startsWith("https://www.rieter.com/"), true);
  assert.ok(product.equipmentNotes.some(note => note.includes("25% faster doffing") && note.includes("90-second cycle")));
  assert.ok(product.equipmentNotes.some(note => note.includes("12% faster") && note.includes("winding machine")));
  assert.ok(product.equipmentNotes.some(note => note.includes("short-balloon setting") && note.includes("installed machines")));
  assert.ok(product.equipmentNotes.some(note => note.includes("3–6% spindle-speed increase") && note.includes("not universal engineering recommendations")));
  assert.ok(product.equipmentNotes.some(note => note.includes("High-Speed Package") && note.includes("12% more yarn") && note.includes("not a universal production factor")));
  assert.ok(product.equipmentNotes.some(note => note.includes("ISM Premium is standard") && note.includes("actual equipment documentation")));
  assert.match(g38.sourceRecords.find(({ id }) => id === "g38-brochure-v5-tr").url, /brochure-3236-v5/);
});

test("G38 brochure V5 preserves FE/SE-specific yarn and draft ranges", () => {
  const brochure = getRieterRingMachineReference("G 38").sourceRecords
    .find(({ id }) => id === "g38-brochure-v5-tr");
  const fe = brochure.variants.find(({ id }) => id === "FE");
  const se = brochure.variants.find(({ id }) => id === "SE");
  assert.equal(fe.specifications.find(({ key }) => key === "mechanicalDraft").value, "8–130");
  assert.equal(se.specifications.find(({ key }) => key === "mechanicalDraft").value, "12–95");
  assert.equal(brochure.specifications.find(({ key }) => key === "maximumSpindlesAt75mmGauge").value, 1632);
  assert.equal(brochure.specifications.find(({ key }) => key === "spindlesPerSection").value, 48);
});

test("G38 Turkish and English V5 compressed-air source units remain separately traceable", () => {
  const g38 = getRieterRingMachineReference("G38");
  const tr = g38.sourceRecords.find(({ id }) => id === "g38-brochure-v5-tr");
  const en = g38.sourceRecords.find(({ id }) => id === "g38-brochure-v5-en");
  const trAir = tr.specifications.find(({ key }) => key === "compressedAirConsumption");
  assert.equal(trAir.value, "1.5 / 1.75 / 2");
  assert.equal(trAir.unit, "Nm³/s");
  assert.match(trAir.qualification, /conflicts with official English V5 source unit/);
  assert.equal(en.specifications.find(({ key }) => key === "compressedAirConsumptionUpTo1440Spindles").value, 1.5);
  assert.equal(en.specifications.find(({ key }) => key === "compressedAirConsumptionUpTo1440Spindles").unit, "Nm³/h");
  assert.equal(en.specifications.find(({ key }) => key === "compressedAirConsumptionUpTo1632Spindles").value, 1.75);
  assert.equal(en.specifications.find(({ key }) => key === "compressedAirConsumptionUpTo1824Spindles").value, 2);
  assert.ok(Object.isFrozen(en.specifications));
});

test("G38 brochure suction and compressed-air discrepancies remain documented by source page", () => {
  const g38 = getRieterRingMachineReference("G38");
  const tr = g38.sourceRecords.find(({ id }) => id === "g38-brochure-v5-tr");
  const en = g38.sourceRecords.find(({ id }) => id === "g38-brochure-v5-en");
  assert.ok(tr.equipmentNotes.some(note => note.includes("p.30 machine-length table") && note.includes("1,440")));
  assert.ok(en.equipmentNotes.some(note => note.includes("p.31 electrical power table") && note.includes("1,488–1,632")));
});


test("G37 is a source-versioned Rieter ring machine with distinct 1200-spindle configuration", () => {
  const g37 = getRieterRingMachineReference("g37");
  assert.ok(g37);
  assert.equal(g37.machineFamily, "RING");
  assert.equal(g37.technology, "ring");
  const tr = g37.sourceRecords.find(({ id }) => id === "g37-brochure-v7-tr");
  const en = g37.sourceRecords.find(({ id }) => id === "g37-brochure-v7-en");
  const portfolio = g37.sourceRecords.find(({ id }) => id === "g37-ring-portfolio-v2");
  assert.ok(tr && en && portfolio);
  assert.equal(tr.revision, "V7, Turkish");
  assert.equal(en.revision, "V7, English");
  assert.equal(tr.specifications.find(({ key }) => key === "maximumSpindlesAt70mmGauge").value, 1824);
  assert.equal(tr.specifications.find(({ key }) => key === "maximumSpindlesAt75mmGauge").value, 1632);
  assert.equal(tr.specifications.find(({ key }) => key === "twistRange").value, "400–3000");
  assert.equal(tr.variants.find(({ id }) => id === "SE").specifications.find(({ key }) => key === "mechanicalDraft").value, "12–95");
  assert.ok(tr.equipmentNotes.some(note => note.includes("separate G 37 1200 economic configuration")));
  assert.match(portfolio.evidenceScope, /semi-electronic ring spinning machine/);
  assert.ok(Object.isFrozen(g37.sourceRecords));
});

test("G38 new-generation brochure claims remain source-qualified and FE/SE separated", () => {
  const g38 = getRieterRingMachineReference("G38");
  const source = g38.sourceRecords.find(({ id }) => id === "g38-new-generation-brochure-v1-tr");
  assert.ok(source);
  assert.equal(source.revision, "V1, Turkish");
  assert.equal(source.specifications.find(({ key }) => key === "maximumSpindleSpeed").value, 28000);
  assert.equal(source.specifications.find(({ key }) => key === "maximumDeliverySpeed").value, 40);
  assert.equal(source.specifications.find(({ key }) => key === "servoDiscCopTransportRate").value, 45);
  assert.equal(source.specifications.find(({ key }) => key === "highSpeedPackageProductionIncrease").value, 12);
  assert.equal(source.specifications.find(({ key }) => key === "shortBalloonAlternativeProductionIncrease").value, 2);
  const fe = source.variants.find(({ id }) => id === "FE");
  const se = source.variants.find(({ id }) => id === "SE");
  assert.equal(fe.specifications.find(({ key }) => key === "draftingSystem").value, "FLEXIdraft");
  assert.equal(se.specifications.find(({ key }) => key === "draftingSystem").value, "semi-electronic drafting drive");
  assert.ok(source.equipmentNotes.some(note => note.includes("not cumulative gains")));
  assert.ok(source.equipmentNotes.some(note => note.includes("not a default for every G 38")));
  assert.ok(source.equipmentNotes.some(note => note.includes("serial-number-specific operating instructions")));
  assert.ok(Object.isFrozen(source));
});

test("G38 source catalog is immutable and unknown models are not guessed", () => {
  const g38 = getRieterRingMachineReference("G38");
  assert.ok(Object.isFrozen(g38));
  assert.ok(Object.isFrozen(g38.sourceRecords[1].variants[0].specifications));
  assert.throws(() => { g38.model = "K 48"; }, TypeError);
  assert.equal(getRieterRingMachineReference("K 48"), null);
  assert.throws(() => getRieterRingMachineReference(" "));
});


test("K48 compact machine has separate current product-page and V6 brochure records", () => {
  const k48 = getRieterRingMachineReference("K48");
  assert.ok(k48);
  assert.equal(k48.machineFamily, "COMPACT");
  assert.equal(k48.technology, "compact");
  const product = k48.sourceRecords.find(({ id }) => id === "k48-product-page");
  const brochure = k48.sourceRecords.find(({ id }) => id === "k48-brochure-v6-en");
  assert.ok(product && brochure);
  assert.equal(product.specifications.find(({ key }) => key === "mechanicalDraft").value, "8–120");
  assert.equal(brochure.specifications.find(({ key }) => key === "mechanicalDraft").value, "8–130");
  assert.equal(brochure.specifications.find(({ key }) => key === "maximumSpindlesAt70mmGauge").value, 1824);
  assert.equal(brochure.specifications.find(({ key }) => key === "maximumSpindlesAt75mmGauge").value, 1632);
  assert.equal(brochure.specifications.find(({ key }) => key === "spindlesPerSection").value, 48);
  assert.ok(product.equipmentNotes.some(note => note.includes("not calculation multipliers")));
  assert.ok(Object.isFrozen(k48.sourceRecords));
});

test("K46 case-study evidence is retained without inventing rated machine limits", () => {
  const k46 = getRieterRingMachineReference("K46");
  assert.ok(k46);
  assert.equal(k46.machineFamily, "COMPACT");
  assert.equal(k46.technology, "compact");
  assert.equal(k46.referenceStatus, "PARTIAL_SOURCE_DATA");
  const story = k46.sourceRecords.find(({ id }) => id === "k46-rieter-success-story-2025");
  assert.ok(story);
  assert.equal(story.specifications.find(({ key }) => key === "documentedShortBalloonUpgradeSpindleSpeedBefore").value, 21800);
  assert.equal(story.specifications.find(({ key }) => key === "documentedShortBalloonUpgradeSpindleSpeedAfter").value, 22300);
  assert.equal(story.specifications.find(({ key }) => key === "documentedProductionIncrease").value, 2.5);
  assert.ok(k46.engineeringLimitations.some(note => note.includes("must remain unavailable")));
  assert.equal(k46.sourceRecords.some(({ specifications = [] }) =>
    specifications.some(({ key }) => key === "maximumSpindles")
  ), false);
});
