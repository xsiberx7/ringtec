import test from "node:test";
import assert from "node:assert/strict";
import { toTex, fromTex } from "../src/core/units.js";

test("Nm, Ne and Tex references cross-check the published count relationships", () => {
  // Nm: metric count (km/kg); Tex: g/1000m.
  assert.equal(toTex(20, "Nm"), 50);
  assert.equal(fromTex(50, "Nm"), 20);
  // Cotton count Ne uses the established 590.5 conversion constant.
  assert.equal(toTex(29.525, "Ne"), 20);
  assert.equal(fromTex(20, "Ne"), 29.525);
  assert.equal(toTex(20, "Tex"), 20);
});

test("count conversions preserve consistency through Tex as common reference", () => {
  for (const count of [10, 20, 30, 40, 60, 80]) {
    const texNm = toTex(count, "Nm");
    const texNe = toTex(count, "Ne");
    assert.ok(Number.isFinite(texNm) && texNm > 0);
    assert.ok(Number.isFinite(texNe) && texNe > 0);
    assert.ok(Math.abs(fromTex(texNm, "Nm") - count) < 1e-12);
    assert.ok(Math.abs(fromTex(texNe, "Ne") - count) < 1e-12);
  }
});
