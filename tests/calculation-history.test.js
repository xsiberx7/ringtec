import test from "node:test";
import assert from "node:assert/strict";
import { clearCalculationHistory, getCalculationHistoryStorageStatus, readCalculationHistory, saveCalculationHistory } from "../src/core/calculation-history.js";

function memoryStorage() {
  const data = new Map();
  return {
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { data.set(key, value); },
    removeItem(key) { data.delete(key); }
  };
}
const entry = (value, id = "ring.count.convert") => ({
  calculationId: id, label: "İplik numarası dönüşümü", value, outputUnit: "tex",
  inputs: { amount: value, unit: "Ne" }, timestamp: "2026-11-26T12:00:00.000Z"
});

test("calculation history stores and reads immutable local entries", () => {
  const storage = memoryStorage();
  assert.equal(saveCalculationHistory(storage, entry(20)), true);
  const history = readCalculationHistory(storage);
  assert.equal(history.length, 1);
  assert.equal(history[0].value, 20);
  assert.ok(Object.isFrozen(history[0]));
  assert.ok(Object.isFrozen(history[0].inputs));
});

test("calculation history is bounded to the newest thirty entries", () => {
  const storage = memoryStorage();
  for (let value = 1; value <= 35; value++) saveCalculationHistory(storage, entry(value));
  const history = readCalculationHistory(storage);
  assert.equal(history.length, 30);
  assert.equal(history[0].value, 35);
  assert.equal(history.at(-1).value, 6);
});

test("calculation history ignores malformed data and handles storage failures", () => {
  const broken = { getItem: () => "{bad json", setItem: () => { throw new Error("quota"); } };
  assert.deepEqual(readCalculationHistory(broken), []);
  assert.equal(saveCalculationHistory(broken, entry(1)), false);
  assert.equal(saveCalculationHistory(null, entry(1)), false);
  assert.equal(saveCalculationHistory(memoryStorage(), { ...entry(1), value: NaN }), false);
});

test("calculation history can be cleared from local storage", () => {
  const storage = memoryStorage();
  saveCalculationHistory(storage, entry(10));
  assert.equal(clearCalculationHistory(storage), true);
  assert.deepEqual(readCalculationHistory(storage), []);
});


test("calculation history reads exact categories without exposing other workflows", () => {
  const storage = memoryStorage();
  saveCalculationHistory(storage, entry(10, "ring.count.conversion-workflow"));
  saveCalculationHistory(storage, entry(20, "ring.twist.calculation-workflow"));
  saveCalculationHistory(storage, entry(30, "ring.draft.forward-workflow"));
  assert.deepEqual(readCalculationHistory(storage, "ring.count.conversion-workflow").map(item => item.value), [10]);
  assert.deepEqual(readCalculationHistory(storage, "ring.twist.calculation-workflow").map(item => item.value), [20]);
});

test("calculation history clears only the selected exact category", () => {
  const storage = memoryStorage();
  saveCalculationHistory(storage, entry(10, "ring.count.conversion-workflow"));
  saveCalculationHistory(storage, entry(20, "ring.twist.calculation-workflow"));
  assert.equal(clearCalculationHistory(storage, "ring.count.conversion-workflow"), true);
  assert.deepEqual(readCalculationHistory(storage).map(item => item.value), [20]);
});

test("calculation history clears a category prefix and preserves unrelated entries", () => {
  const storage = memoryStorage();
  saveCalculationHistory(storage, entry(10, "ring.draft.forward-workflow"));
  saveCalculationHistory(storage, entry(20, "ring.draft.reverse-workflow"));
  saveCalculationHistory(storage, entry(30, "ring.twist.calculation-workflow"));
  assert.equal(clearCalculationHistory(storage, "ring.draft.*"), true);
  assert.deepEqual(readCalculationHistory(storage).map(item => item.value), [30]);
  assert.deepEqual(readCalculationHistory(storage, "ring.draft.*"), []);
});


test("calculation history rejects invalid timestamps and non-finite nested inputs", () => {
  const storage = memoryStorage();
  assert.equal(saveCalculationHistory(storage, { ...entry(1), timestamp: "not-a-date" }), false);
  assert.equal(saveCalculationHistory(storage, { ...entry(1), inputs: { amount: Infinity } }), false);
  assert.equal(saveCalculationHistory(storage, { ...entry(1), inputs: { amount: NaN } }), false);
  assert.equal(saveCalculationHistory(storage, { ...entry(1), calculationId: " " }), false);
  assert.deepEqual(readCalculationHistory(storage), []);
});

test("calculation history deeply freezes nested input snapshots", () => {
  const storage = memoryStorage();
  const snapshot = { roller: { front: 1200 }, samples: [1, 2] };
  assert.equal(saveCalculationHistory(storage, { ...entry(4), inputs: snapshot }), true);
  const saved = readCalculationHistory(storage)[0];
  assert.ok(Object.isFrozen(saved.inputs.roller));
  assert.ok(Object.isFrozen(saved.inputs.samples));
  assert.throws(() => { saved.inputs.roller.front = 1; }, TypeError);
});

test("calculation history filters malformed records while retaining valid records", () => {
  const storage = memoryStorage();
  storage.setItem("ringtex.calculation-history.v1", JSON.stringify([
    entry(12),
    { ...entry(13), timestamp: "yesterday" },
    { ...entry(14), inputs: { a: { b: { c: { d: { e: { f: { g: 1 } } } } } } } }
  ]));
  assert.deepEqual(readCalculationHistory(storage).map(item => item.value), [12]);
});

test("calculation history reports storage availability and read failures", () => {
  assert.deepEqual(getCalculationHistoryStorageStatus(null), {
    available: false, message: "Bu cihazda yerel geçmiş depolaması kullanılamıyor."
  });
  assert.equal(getCalculationHistoryStorageStatus(memoryStorage()).available, true);
  const denied = { getItem() { throw new Error("denied"); }, setItem() {} };
  assert.equal(getCalculationHistoryStorageStatus(denied).available, false);
});

test("scoped history clear requires writable storage and reports failure", () => {
  const readOnly = { getItem() { return JSON.stringify([entry(1)]); } };
  assert.equal(clearCalculationHistory(readOnly, "ring.count.*"), false);
  assert.equal(clearCalculationHistory({ setItem() { throw new Error("quota"); } }, "ring.count.*"), false);
});


test("storage status verifies write access and restores any pre-existing probe value", () => {
  const storage = memoryStorage();
  storage.setItem("ringtex.storage-health-check.v1", "preserve-me");
  assert.equal(getCalculationHistoryStorageStatus(storage).available, true);
  assert.equal(storage.getItem("ringtex.storage-health-check.v1"), "preserve-me");

  const readOnly = {
    getItem() { return null; },
    setItem() { throw new Error("quota exceeded"); },
    removeItem() {}
  };
  assert.equal(getCalculationHistoryStorageStatus(readOnly).available, false);
});

test("storage status cleans up its probe after a successful capability check", () => {
  const storage = memoryStorage();
  assert.equal(getCalculationHistoryStorageStatus(storage).available, true);
  assert.equal(storage.getItem("ringtex.storage-health-check.v1"), null);
});
