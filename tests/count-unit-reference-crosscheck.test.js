import test from "node:test";
import assert from "node:assert/strict";
import { toTex, fromTex } from "../src/core/units.js";

test("Nm, Ne and Tex reference values cross-check the count relationships", () => {
  // Nm: metric count (km/kg); Tex: g/1000m.
  assert.equal(toTex(20, "Nm"), 50);
  assert.equal(fromTex(50, "Nm"), 20);
  // Cotton count Ne uses the established 590.5 conversion constant.
  assert.equal(toTex(29.525, "Ne"), 20);
  assert.equal(fromTex(20, "Ne"), 29.525);
  assert.equal(toTex(20, "Tex"), 20);
});

test("Nm, Ne and Tex conversions round-trip through Tex", () => {
  for (const count of [10, 20, 30, 40, 60, 80]) {
    for (const unit of ["Nm", "Ne", "Tex"]) {
      const tex = toTex(count, unit);
      assert.ok(Number.isFinite(tex) && tex > 0, `${count} ${unit} must produce a positive finite Tex value`);
      assert.ok(Math.abs(fromTex(tex, unit) - count) < 1e-12, `${count} ${unit} must round-trip`);
    }
  }
});

test("dTex converts to and from Tex by a factor of ten", () => {
  assert.equal(toTex(100, "dTex"), 10);
  assert.equal(fromTex(10, "dTex"), 100);
});
