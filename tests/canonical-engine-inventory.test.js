import test from "node:test";
import assert from "node:assert/strict";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";

test("canonical engine inventory is unique and structurally complete", () => {
  const engine=createRieterRingCalculationEngine();
  const entries=engine.list();
  assert.ok(entries.length >= 70, "canonical inventory should retain its broad calculation coverage");
  const ids=entries.map(x=>x.id);
  assert.equal(new Set(ids).size, ids.length, "ids must be unique");
  for(const entry of entries){
    assert.equal(entry.domain,"ring-spinning");
    for(const field of ["id","label","outputUnit","formula","version"]) assert.ok(typeof entry[field]==="string" && entry[field].trim(),entry.id+" missing "+field);
    assert.ok(Array.isArray(entry.inputs));
    for(const input of entry.inputs) assert.ok(typeof input.name==="string" && input.name.trim(),entry.id+" has malformed input schema");
  }
});
test("canonical engine inventory excludes energy calculations", () => {
  const ids=createRieterRingCalculationEngine().list().map(x=>x.id.toLowerCase());
  assert.ok(!ids.some(id=>/(energy|electric|power|kwh)/.test(id)));
});
test("canonical engine registry reports inventory consistently", () => {
  const engine=createRieterRingCalculationEngine();
  for(const item of engine.list()) assert.ok(engine.has(item.id));
});
