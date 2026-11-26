import test from "node:test";
import assert from "node:assert/strict";
import { clearCalculationHistory, readCalculationHistory, saveCalculationHistory } from "../src/core/calculation-history.js";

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
