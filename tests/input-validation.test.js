import test from "node:test";
import assert from "node:assert/strict";
import { validateSpindleCounts, validatePercentRange } from "../src/ui/input-validation.js";

test("spindle count validation enforces positive integer and active <= installed", () => {
  assert.equal(validateSpindleCounts(1000, 900), true);
  assert.throws(() => validateSpindleCounts(0, 1));
  assert.throws(() => validateSpindleCounts(100, 101), /aşamaz/);
  assert.throws(() => validateSpindleCounts(100, 10.5));
});

test("percentage inputs reject values outside their declared range", () => {
  assert.equal(validatePercentRange(85, "Verim"), true);
  assert.throws(() => validatePercentRange(-1, "Verim"));
  assert.throws(() => validatePercentRange(101, "Verim"));
  assert.equal(validatePercentRange(120, "Özel senaryo", 200), true);
});