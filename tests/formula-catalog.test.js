import test from "node:test";
import assert from "node:assert/strict";
import { FORMULA_CATALOG, getFormulaInfo, formatCalculationValue } from "../src/core/formula-catalog.js";

test("catalog documents every calculator panel with traceable identifiers", () => {
  for (const id of ["count", "twist", "draft", "production", "cop", "elastane", "compare"]) {
    const info = getFormulaInfo(id);
    assert.ok(info.id);
    assert.ok(info.expression);
    assert.ok(info.inputs);
    assert.ok(info.output);
    assert.ok(info.assumptions);
    assert.ok(info.status);
  }
  assert.equal(Object.keys(FORMULA_CATALOG).length, 7);
});

test("twist coefficient is explicitly marked for source verification", () => {
  assert.match(getFormulaInfo("twist").status, /doğrulaması gerekli/);
});

test("theoretical production documents excluded real-world losses", () => {
  assert.match(getFormulaInfo("production").assumptions, /Kopuş, duruş/);
});

test("unknown formula panels fail clearly", () => {
  assert.throws(() => getFormulaInfo("missing"), /Unknown formula panel/);
});

test("numeric formatting uses Turkish locale and configurable precision", () => {
  assert.equal(formatCalculationValue(1234.56789, 2), "1.234,57");
  assert.throws(() => formatCalculationValue(Infinity));
  assert.throws(() => formatCalculationValue(1, 13));
});
