import test from "node:test";
import assert from "node:assert/strict";
import { answerTechnicalQuestion, findRelatedFormulas } from "../src/core/technical-teacher.js";
import { FORMULA_CATALOG } from "../src/core/formula-catalog.js";

test("teacher retrieves the count formula for Turkish count questions", () => {
  const result = answerTechnicalQuestion("Tex ve Nm iplik numarası dönüşümü nasıl?");
  assert.deepEqual(result.formulaIds, ["COUNT-001"]);
  assert.equal(result.confidence, "FORMULA_REFERENCE");
  assert.match(result.answer, /Tex = 1000 \/ Nm/);
});

test("teacher retrieves twist formula and preserves its verification warning", () => {
  const result = answerTechnicalQuestion("Büküm TPM ve TPI dönüşümü");
  assert.deepEqual(result.formulaIds, ["TWIST-001"]);
  assert.match(result.answer, /kaynağı doğrulaması gerekli/i);
});

test("teacher does not invent an answer when no source or formula matches", () => {
  const result = answerTechnicalQuestion("Özel bir makinenin üreticiye özgü bakım aralığı nedir?");
  assert.equal(result.confidence, "NO_MATCH");
  assert.match(result.answer, /bulamadım/);
});

test("teacher only cites knowledge backed by verified source records", () => {
  const knowledge = [{
    id: "KNOW-1", title: "Test bilgi", category: "YARN",
    summary: "Kaynaklı özet", details: "Ayrıntı", keywords: ["iplik"],
    sourceIds: ["SRC-1"], formulaIds: [], status: "VERIFIED"
  }];
  const unverified = answerTechnicalQuestion("iplik", {
    knowledge, sources: [{ id: "SRC-1", status: "IN_REVIEW" }], catalog: {}
  });
  assert.equal(unverified.knowledgeIds.length, 0);
  assert.match(unverified.answer, /kesin teknik bilgi olarak kullanmadım/);
  const verified = answerTechnicalQuestion("iplik", {
    knowledge, sources: [{ id: "SRC-1", status: "VERIFIED" }], catalog: {}
  });
  assert.deepEqual(verified.sourceIds, ["SRC-1"]);
  assert.equal(verified.confidence, "SOURCE_BACKED");
});

test("teacher validates question size and empty input", () => {
  assert.throws(() => answerTechnicalQuestion("  "), /soru yazın/);
  assert.throws(() => answerTechnicalQuestion("x".repeat(1001)), /1000 karakter/);
});

test("formula retrieval uses stable formula IDs", () => {
  assert.deepEqual(findRelatedFormulas("RING-PROD-001", FORMULA_CATALOG).map(item => item.id), ["RING-PROD-001"]);
});
