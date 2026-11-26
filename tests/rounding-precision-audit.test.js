import test from "node:test";
import assert from "node:assert/strict";
import { roundResult } from "../src/core/result-validation.js";

test("rounding keeps the established decimal precision behavior", () => {
  assert.equal(roundResult(2.345, 2), 2.35);
  assert.equal(roundResult(2.345, 1), 2.3);
  assert.equal(roundResult(1.005, 2), 1.01);
  assert.equal(roundResult(12.5, 0), 13);
});

test("rounding accepts the documented precision boundaries", () => {
  assert.equal(roundResult(1.2345678901234, 12), 1.234567890123);
  assert.equal(roundResult(0.0000000000004, 12), 0);
});

test("rounding rejects invalid values and precision settings", () => {
  for (const value of [NaN, Infinity, -Infinity, "2.5", null]) {
    assert.throws(() => roundResult(value));
  }
  for (const digits of [-1, 1.5, 13, NaN, Infinity]) {
    assert.throws(() => roundResult(2.5, digits));
  }
});

test("rounding rejects overflow instead of returning a non-finite result", () => {
  assert.throws(() => roundResult(1e308, 2), /hesaplanabilir bir sayı değil/);
});

test("rounding normalizes negative zero while preserving signed half-step behavior", () => {
  const negativeZero = roundResult(-0.0001, 2);
  assert.equal(negativeZero, 0);
  assert.equal(Object.is(negativeZero, -0), false);
  assert.equal(roundResult(-1.5, 0), -1);
  assert.equal(roundResult(1.5, 0), 2);
});
