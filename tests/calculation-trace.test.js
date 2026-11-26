import test from "node:test";
import assert from "node:assert/strict";
import { renderCalculationTraceList } from "../src/ui/calculation-trace.js";

const trace = {
  calculationId: "ring.count.to-tex",
  formula: "tex = 1000 / Nm",
  version: "1.0.0",
  unit: "tex",
  inputs: { value: 50, unit: "Nm" },
  source: "RINGTEX canonical formula",
  assumptions: ["Linear density conversion"]
};

test("shared trace renderer presents consistent metadata and optional heading", () => {
  const html = renderCalculationTraceList([trace], "Dönüşüm adımları");
  for (const value of ["Dönüşüm adımları", "ring.count.to-tex", "tex = 1000 / Nm", "1.0.0", "50", "RINGTEX canonical formula", "Linear density conversion"]) {
    assert.ok(html.includes(value), "missing rendered value: " + value);
  }
  assert.match(html, /aria-label=/);
  assert.match(html, /aria-label="1\. hesaplama adımı"/);
});

test("shared trace renderer escapes untrusted metadata", () => {
  const html = renderCalculationTraceList([{ ...trace, calculationId: "<script>alert(1)</script>", formula: "<img src=x>", inputs: { value: "<unsafe>" }, source: "<source>", assumptions: ["<assumption>"] }]);
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("&lt;unsafe&gt;"));
});

test("shared trace renderer rejects missing and malformed trace metadata", () => {
  assert.throws(() => renderCalculationTraceList([]), /en az bir/);
  assert.throws(() => renderCalculationTraceList([{}]), /eksik veya geçersiz/);
});
