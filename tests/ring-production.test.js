import test from "node:test";
import assert from "node:assert/strict";
import { ringProductionKgHour } from "../src/core/calculations.js";

test("ring production returns the theoretical kg/hour at full efficiency", () => {
  const result = ringProductionKgHour(25000, 800, 20, 1000, 100);
  assert.ok(Math.abs(result - 37.5) < 1e-10);
});

test("ring production applies efficiency proportionally", () => {
  const full = ringProductionKgHour(25000, 800, 20, 1000, 100);
  const reduced = ringProductionKgHour(25000, 800, 20, 1000, 80);
  assert.ok(Math.abs(reduced - full * 0.8) < 1e-10);
});

test("ring production rejects invalid machine parameters", () => {
  assert.throws(() => ringProductionKgHour(0, 800, 20, 1000, 100));
  assert.throws(() => ringProductionKgHour(25000, 0, 20, 1000, 100));
  assert.throws(() => ringProductionKgHour(25000, 800, -20, 1000, 100));
  assert.throws(() => ringProductionKgHour(25000, 800, 20, 0, 100));
  assert.throws(() => ringProductionKgHour(25000, 800, 20, 1000, 101));
});
