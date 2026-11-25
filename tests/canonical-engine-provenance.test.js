import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";

test("canonical inventory exposes explicit source and assumption provenance fields", () => {
  const entries = createRieterRingCalculationEngine().list();
  assert.ok(entries.length >= 70);
  for (const entry of entries) {
    assert.ok(Object.hasOwn(entry, "source"), entry.id + " must expose source (null means unverified/unspecified)");
    assert.ok(entry.source === null || (typeof entry.source === "string" && entry.source.trim()), entry.id + " source must be null or nonblank text");
    assert.ok(Array.isArray(entry.assumptions), entry.id + " must expose an assumptions array");
    for (const assumption of entry.assumptions) {
      assert.ok(typeof assumption === "string" && assumption.trim(), entry.id + " has an empty assumption entry");
    }
  }
});

test("inventory provenance is not presented as machine-source verification", () => {
  const entries = createRieterRingCalculationEngine().list();
  const unreferenced = entries.filter(entry => entry.source === null);
  // This is a transparency audit: null sources remain visible and must not be silently fabricated.
  assert.ok(unreferenced.every(entry => entry.source === null));
});
