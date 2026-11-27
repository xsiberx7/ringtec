import test from "node:test";
import assert from "node:assert/strict";
import { toTex, fromTex } from "../src/core/units.js";

// Reference values independently derived from the unit definitions:
// Nm = metric number (km/kg), Ne = cotton count (lb/840 yd),
// Tex = g/km, dTex = g/10 km.
test("count-unit conversion reference values", () => {
  assert.equal(toTex(20, "Nm"), 50);
  assert.equal(toTex(29.525, "Ne"), 20);
  assert.equal(toTex(20, "Tex"), 20);
  assert.equal(toTex(200, "dTex"), 20);

  assert.equal(fromTex(50, "Nm"), 20);
  assert.equal(fromTex(20, "Ne"), 29.525);
  assert.equal(fromTex(20, "Tex"), 20);
  assert.equal(fromTex(20, "dTex"), 200);
});

test("count conversions are consistent through Tex reference", () => {
  const samples = [1, 5, 10, 20, 40, 100];
  for (const tex of samples) {
    const roundTrips = [
      ["Nm", 1000 / tex],
      ["Ne", 590.5 / tex],
      ["Tex", tex],
      ["dTex", tex * 10],
    ];
    for (const [unit, expected] of roundTrips) {
      const converted = toTex(expected, unit);
      assert.ok(Math.abs(converted - tex) <= Math.max(1e-10, tex * 1e-12), unit);
      const restored = fromTex(tex, unit);
      assert.ok(Math.abs(restored - expected) <= Math.max(1e-10, expected * 1e-12), unit);
    }
  }
});
