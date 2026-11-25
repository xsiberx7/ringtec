// RINGTEX educational knowledge index. Records remain empty until source-backed content is reviewed.
export const KNOWLEDGE_CATEGORIES = Object.freeze([
  { id: "FIBER", title: "Elyaf", description: "Doğal ve kimyasal elyaflara ilişkin teknik kavramlar." },
  { id: "YARN", title: "İplik", description: "İplik yapısı, numara sistemleri ve temel iplik özellikleri." },
  { id: "SPINNING", title: "Eğirme süreçleri", description: "Eğirme yöntemleri ve süreç kavramları." },
  { id: "MACHINES", title: "Makineler", description: "Tekstil makineleri ve makine alt sistemleri." },
  { id: "PARAMETERS", title: "Teknik parametreler", description: "Büküm, draft ve diğer hesaplama parametreleri." },
  { id: "CALCULATIONS", title: "Hesaplama kavramları", description: "RINGTEX formülleri ve hesaplama varsayımları." }
]);

// No technical claims are seeded without a reviewed document.
export const TECHNICAL_KNOWLEDGE = Object.freeze([]);

const categoryIds = new Set(KNOWLEDGE_CATEGORIES.map(item => item.id));
const reviewStatuses = new Set(["UNREVIEWED", "IN_REVIEW", "VERIFIED", "REJECTED"]);

function requiredText(value, field) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`Knowledge field "${field}" is required.`);
  return value.trim();
}

export function validateKnowledgeRecord(record, { sources = [], formulaCatalog = {} } = {}) {
  if (!record || typeof record !== "object") throw new Error("Knowledge record is required.");
  const id = requiredText(record.id, "id");
  const title = requiredText(record.title, "title");
  const category = requiredText(record.category, "category");
  const summary = requiredText(record.summary, "summary");
  const details = requiredText(record.details, "details");
  if (!categoryIds.has(category)) throw new Error("Unknown knowledge category.");
  const status = record.status ?? "UNREVIEWED";
  if (!reviewStatuses.has(status)) throw new Error("Unsupported knowledge review status.");
  if (!Array.isArray(record.keywords) || record.keywords.length === 0 ||
      record.keywords.some(word => typeof word !== "string" || !word.trim())) {
    throw new Error("At least one non-empty keyword is required.");
  }
  if (!Array.isArray(record.sourceIds) || record.sourceIds.length === 0) {
    throw new Error("At least one source ID is required for every knowledge record.");
  }
  const sourceMap = new Map(sources.map(source => [source.id, source]));
  for (const sourceId of record.sourceIds) {
    if (!sourceMap.has(sourceId)) throw new Error(`Unknown source ID: ${sourceId}`);
  }
  if (status === "VERIFIED" && record.sourceIds.some(sourceId => sourceMap.get(sourceId).status !== "VERIFIED")) {
    throw new Error("Verified knowledge requires every linked source to be VERIFIED.");
  }
  const formulaIds = record.formulaIds ?? [];
  if (!Array.isArray(formulaIds) || formulaIds.some(formulaId =>
    !Object.values(formulaCatalog).some(formula => formula.id === formulaId))) {
    throw new Error("Knowledge record contains an unknown formula ID.");
  }
  return {
    id, title, category, summary, details,
    keywords: [...new Set(record.keywords.map(word => word.trim().toLocaleLowerCase("tr-TR")))],
    formulaIds: [...formulaIds],
    sourceIds: [...new Set(record.sourceIds)],
    status
  };
}

export function searchTechnicalKnowledge(query = "", { category = "ALL", records = TECHNICAL_KNOWLEDGE } = {}) {
  if (!Array.isArray(records)) throw new Error("Knowledge records must be an array.");
  if (category !== "ALL" && !categoryIds.has(category)) throw new Error("Unknown knowledge category.");
  const needle = String(query).trim().toLocaleLowerCase("tr-TR");
  return records.filter(record => {
    if (category !== "ALL" && record.category !== category) return false;
    if (!needle) return true;
    const haystack = [record.title, record.summary, record.details, ...(record.keywords ?? [])]
      .join(" ").toLocaleLowerCase("tr-TR");
    return haystack.includes(needle);
  });
}

export function knowledgeStatusSummary(records = TECHNICAL_KNOWLEDGE) {
  const result = { total: records.length, verified: 0, pending: 0, rejected: 0 };
  for (const record of records) {
    if (record.status === "VERIFIED") result.verified += 1;
    else if (record.status === "REJECTED") result.rejected += 1;
    else result.pending += 1;
  }
  return result;
}
