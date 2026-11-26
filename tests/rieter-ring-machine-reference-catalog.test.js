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

test("G38 source catalog is immutable and unknown models are not guessed", () => {
  const g38 = getRieterRingMachineReference("G38");
  assert.ok(Object.isFrozen(g38));
  assert.ok(Object.isFrozen(g38.sourceRecords[1].variants[0].specifications));
  assert.throws(() => { g38.model = "K 48"; }, TypeError);
  assert.equal(getRieterRingMachineReference("K 48"), null);
  assert.throws(() => getRieterRingMachineReference(" "));
});
