import test from "node:test";
import assert from "node:assert/strict";
import { FORMULA_CATALOG } from "../src/core/formula-catalog.js";
import { KNOWLEDGE_CATEGORIES, TECHNICAL_KNOWLEDGE, validateKnowledgeRecord, searchTechnicalKnowledge, knowledgeStatusSummary } from "../src/core/technical-knowledge.js";

const source = { id: "SRC-TEST-01", status: "VERIFIED" };
const record = {
  id: "KNOW-TEST-01",
  title: "Test iplik kavramı",
  category: "YARN",
  summary: "Kaynakla desteklenen kısa açıklama.",
  details: "Bu içerik yalnızca doğrulama akışını test eden örnek bir kayıttır.",
  keywords: ["İplik", "test"],
  formulaIds: ["COUNT-001"],
  sourceIds: ["SRC-TEST-01"],
  status: "VERIFIED"
};

test("knowledge library starts empty and exposes a controlled taxonomy", () => {
  assert.deepEqual(TECHNICAL_KNOWLEDGE, []);
  assert.deepEqual(KNOWLEDGE_CATEGORIES.map(item => item.id), ["FIBER", "YARN", "SPINNING", "MACHINES", "PARAMETERS", "CALCULATIONS"]);
  assert.deepEqual(knowledgeStatusSummary(), { total: 0, verified: 0, pending: 0, rejected: 0 });
});

test("knowledge records require category, content, keywords and source provenance", () => {
  assert.equal(validateKnowledgeRecord(record, { sources: [source], formulaCatalog: FORMULA_CATALOG }).id, record.id);
  assert.throws(() => validateKnowledgeRecord({ ...record, category: "UNKNOWN" }, { sources: [source], formulaCatalog: FORMULA_CATALOG }), /category/);
  assert.throws(() => validateKnowledgeRecord({ ...record, sourceIds: [] }, { sources: [source], formulaCatalog: FORMULA_CATALOG }), /source ID/);
  assert.throws(() => validateKnowledgeRecord({ ...record, sourceIds: ["MISSING"] }, { sources: [source], formulaCatalog: FORMULA_CATALOG }), /Unknown source ID/);
});

test("verified knowledge cannot cite an unverified source", () => {
  assert.throws(() => validateKnowledgeRecord(record, { sources: [{ ...source, status: "IN_REVIEW" }], formulaCatalog: FORMULA_CATALOG }), /every linked source/);
});

test("formula links must resolve to catalog identifiers", () => {
  assert.throws(() => validateKnowledgeRecord({ ...record, formulaIds: ["NO-SUCH-FORMULA"] }, { sources: [source], formulaCatalog: FORMULA_CATALOG }), /unknown formula ID/);
});

test("search filters by Turkish text and category", () => {
  const records = [
    record,
    { ...record, id: "KNOW-TEST-02", title: "Pamuk elyafı", category: "FIBER", keywords: ["pamuk"] }
  ];
  assert.equal(searchTechnicalKnowledge("iplik", { records }).length, 1);
  assert.equal(searchTechnicalKnowledge("", { category: "FIBER", records }).length, 1);
  assert.throws(() => searchTechnicalKnowledge("", { category: "BAD", records }), /category/);
});

test("knowledge status summary counts review states", () => {
  assert.deepEqual(knowledgeStatusSummary([
    { status: "VERIFIED" }, { status: "UNREVIEWED" }, { status: "REJECTED" }
  ]), { total: 3, verified: 1, pending: 1, rejected: 1 });
});

test("every formula is linked to known technical knowledge categories", () => {
  const categoryIds = new Set(KNOWLEDGE_CATEGORIES.map(category => category.id));
  const formulas = Object.values(FORMULA_CATALOG);
  assert.equal(new Set(formulas.map(formula => formula.id)).size, formulas.length);
  for (const formula of formulas) {
    assert.ok(Array.isArray(formula.relatedTopicIds) && formula.relatedTopicIds.length > 0);
    for (const topicId of formula.relatedTopicIds) assert.ok(categoryIds.has(topicId), `Unknown topic ${topicId} in ${formula.id}`);
  }
});
