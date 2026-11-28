import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { RIETER_FIELD_REFERENCE_01, compareFieldMachineReference } from "../src/core/field-machine-reference.js";

test("Rieter field profile preserves all values transcribed from the supplied panel photo", () => {
  const values = Object.fromEntries(RIETER_FIELD_REFERENCE_01.values.map(item => [item.key, item.value]));
  assert.equal(values.maximumSpindleRpm, 20000);
  assert.equal(values.averageSpindleRpm, 19542);
  assert.equal(values.rearWindingRpm, 7344);
  assert.equal(values.twistTpm, 1280);
  assert.equal(values.twistCoefficientAlphaM, 126);
  assert.equal(values.totalDraft, 64.4);
  assert.equal(values.spindleRotationDirection, "Z");
  assert.equal(values.theoreticalTravelerWeight, 20.0);
  assert.equal(values.maximumTravelerSpeed, 37.6);
  assert.equal(RIETER_FIELD_REFERENCE_01.model, null);
  assert.match(RIETER_FIELD_REFERENCE_01.modelStatus, /doğrulanmadı/);
  assert.ok(Object.isFrozen(RIETER_FIELD_REFERENCE_01.values));
});

test("field comparison reports signed absolute and percentage differences", () => {
  const result = compareFieldMachineReference(RIETER_FIELD_REFERENCE_01.values, {
    maximumSpindleRpm: "19800",
    averageSpindleRpm: "19542",
    spindleRotationDirection: "Z"
  });
  assert.equal(result[0].difference, -200);
  assert.equal(result[0].differencePercent, -1);
  assert.equal(result[1].difference, 0);
  assert.equal(result[1].differencePercent, 0);
  assert.equal(result[6].status, "match");
  assert.equal(result[2].status, "not-entered");
});

test("field comparison rejects invalid numeric comparison input", () => {
  assert.throws(() => compareFieldMachineReference(RIETER_FIELD_REFERENCE_01.values, {
    maximumSpindleRpm: "hatalı"
  }), /geçerli bir sayı/);
});

test("Rieter field reference is wired into navigation, app routing and offline cache", async () => {
  const [modules, main, worker, screen] = await Promise.all([
    readFile(new URL("../src/app/module-catalog.js", import.meta.url), "utf8"),
    readFile(new URL("../src/main.js", import.meta.url), "utf8"),
    readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
    readFile(new URL("../src/ui/rieter-field-reference-screen.js", import.meta.url), "utf8")
  ]);
  assert.match(modules, /rieter-field-reference/);
  assert.match(main, /renderRieterFieldReferenceScreen/);
  assert.match(main, /rieter-field-reference.*renderRieterFieldReferenceScreen/s);
  assert.match(worker, /ringtex-offline-v38/);
  assert.match(worker, /src\/core\/field-machine-reference\.js/);
  assert.match(worker, /src\/ui\/rieter-field-reference-screen\.js/);
  assert.match(screen, /Değerleri karşılaştır/);
  assert.match(screen, /Fotoğraf değerlerine dön/);
});
