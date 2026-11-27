import test from "node:test";
import assert from "node:assert/strict";
import { toTex, fromTex } from "../src/core/units.js";

test("count units round-trip across Nm, Ne, Tex and dTex", () => {
  for (const tex of [3.7, 10, 20, 30, 100, 590.5, 1000]) {
    for (const unit of ["Nm", "Ne", "Tex", "dTex"]) {
      const converted = fromTex(tex, unit);
      assert.ok(Number.isFinite(converted) && converted > 0);
      assert.ok(Math.abs(toTex(converted, unit) - tex) <= Math.max(1e-10, tex * 1e-12), `${tex} tex round-trip via ${unit}`);
    }
  }
});

test("Tex conversion reference anchors remain stable", () => {
  assert.equal(toTex(100, "Tex"), 100);
  assert.equal(toTex(10, "dTex"), 1);
  assert.equal(fromTex(1, "dTex"), 10);
  assert.equal(toTex(10, "Nm"), 100);
  assert.equal(fromTex(100, "Nm"), 10);
  assert.equal(toTex(10, "Ne"), 59.05);
  assert.equal(fromTex(59.05, "Ne"), 10);
});

test("count conversion accepts numeric text and Turkish decimal commas", () => {
  assert.equal(toTex("10", "Ne"), 59.05);
  assert.equal(toTex("10,0", "Nm"), 100);
  assert.equal(fromTex("59,05", "Ne"), 10);
  assert.equal(toTex(" 100 ", "Tex"), 100);
});

test("count conversion rejects invalid values and units", () => {
  for (const value of [0, -1, NaN, Infinity, -Infinity, null, undefined, "", "  ", "abc", "1,2,3", true, {}]) {
    assert.throws(() => toTex(value, "Tex"));
    assert.throws(() => fromTex(value, "Tex"));
  }
  for (const unit of ["", "kg", "ne", "unknown", null]) {
    assert.throws(() => toTex(10, unit));
    assert.throws(() => fromTex(10, unit));
  }
});
