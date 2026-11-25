import test from "node:test";
import assert from "node:assert/strict";
import { countUnits, toTex, fromTex } from "../src/core/units.js";

test("declared yarn count units are unique and conversions round-trip", () => {
  assert.deepEqual(countUnits, ["Nm", "Ne", "Tex", "dTex"]);
  assert.equal(new Set(countUnits).size, countUnits.length);
  for (const unit of countUnits) {
    const tex = toTex(24, unit);
    const restored = fromTex(tex, unit);
    assert.ok(Math.abs(restored - 24) < 1e-10, unit + " conversion must round-trip");
  }
});

test("yarn count conversion rejects unsupported units and non-positive values", () => {
  for (const unit of ["", "NeK", "denier", null]) {
    assert.throws(() => toTex(24, unit), /Birim seçimi geçersiz/);
    assert.throws(() => fromTex(24, unit), /Birim seçimi geçersiz/);
  }
  for (const value of [0, -1, NaN, Infinity, -Infinity]) {
    assert.throws(() => toTex(value, "Tex"));
    assert.throws(() => fromTex(value, "Tex"));
  }
});

test("numeric text input is handled consistently for count-to-tex conversion", () => {
  assert.equal(toTex("20", "Nm"), 50);
  assert.throws(() => toTex("", "Nm"));
  assert.throws(() => toTex("not-a-number", "Nm"));
});

test("conversions reject overflow and underflow results", () => {
  assert.throws(() => toTex(Number.MIN_VALUE, "Nm"), /sonlu ve pozitif/);
  assert.throws(() => fromTex(Number.MIN_VALUE, "Nm"), /sonlu ve pozitif/);
  assert.throws(() => fromTex(Number.MAX_VALUE, "dTex"), /sonlu ve pozitif/);
  assert.throws(() => toTex(Number.MIN_VALUE, "dTex"), /sonlu ve pozitif/);
});

test("ordinary finite conversions retain their existing results", () => {
  assert.equal(toTex(20, "Nm"), 50);
  assert.equal(fromTex(50, "Nm"), 20);
  assert.equal(toTex(200, "dTex"), 20);
  assert.equal(fromTex(20, "dTex"), 200);
});
