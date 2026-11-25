import { FORMULA_CATALOG } from "./formula-catalog.js";
import { TECHNICAL_KNOWLEDGE, searchTechnicalKnowledge } from "./technical-knowledge.js";
import { TECHNICAL_SOURCES } from "./technical-sources.js";

const topicTerms = Object.freeze({
  count: ["numara", "tex", "dtex", "nm", "ne", "iplik numarası", "count"],
  twist: ["büküm", "tpm", "tpi", "alfa", "alpha"],
  draft: ["draft", "çekim", "çekim oranı"],
  production: ["üretim", "kg/saat", "ring üretim", "iğ devri", "rpm"],
  cop: ["kops", "bobin ağırlığı", "dara"],
  elastane: ["elastan", "elastan oranı", "kompozisyon", "bileşen"],
  compare: ["senaryo", "karşılaştır"]
});

function normalize(value) {
  return String(value ?? "").trim().toLocaleLowerCase("tr-TR");
}

export function findRelatedFormulas(question, catalog = FORMULA_CATALOG) {
  const query = normalize(question);
  if (!query) return [];
  const ids = Object.entries(topicTerms)
    .filter(([, terms]) => terms.some(term => {
      if (["nm", "ne", "tex", "tpm", "tpi", "rpm"].includes(term)) {
        return new RegExp(`(^|[^\\p{L}\\p{N}])${term}([^\\p{L}\\p{N}]|$)`, "u").test(query);
      }
      return query.includes(term);
    }))
    .map(([id]) => id);
  const directMatches = Object.entries(catalog)
    .filter(([id, formula]) => ids.includes(id) ||
      query.includes(normalize(formula.id)) ||
      query.includes(normalize(formula.title)));
  return [...new Map(directMatches.map(([, formula]) => [formula.id, formula])).values()];
}

export function answerTechnicalQuestion(question, {
  knowledge = TECHNICAL_KNOWLEDGE,
  sources = TECHNICAL_SOURCES,
  catalog = FORMULA_CATALOG
} = {}) {
  const cleanQuestion = String(question ?? "").trim();
  if (!cleanQuestion) throw new Error("Lütfen tekstil alanında bir soru yazın.");
  if (cleanQuestion.length > 1000) throw new Error("Soru en fazla 1000 karakter olabilir.");

  const relatedFormulas = findRelatedFormulas(cleanQuestion, catalog);
  const relatedKnowledge = searchTechnicalKnowledge(cleanQuestion, { records: knowledge });
  const verifiedKnowledge = relatedKnowledge.filter(record => record.status === "VERIFIED" &&
    record.sourceIds?.length &&
    record.sourceIds.every(id => sources.some(source => source.id === id && source.status === "VERIFIED")));
  const pendingKnowledge = relatedKnowledge.filter(record => !verifiedKnowledge.includes(record));

  const sections = [];
  if (verifiedKnowledge.length) {
    sections.push("Kaynakla doğrulanmış bilgi:");
    for (const record of verifiedKnowledge) {
      const refs = record.sourceIds.join(", ");
      sections.push(`• ${record.title}: ${record.summary} (Kaynak kimliği: ${refs})`);
    }
  }

  if (relatedFormulas.length) {
    sections.push("İlgili RINGTEX formül referansları:");
    for (const formula of relatedFormulas) {
      sections.push(`• ${formula.title} [${formula.id}]: ${formula.expression}. Durum: ${formula.status}. Varsayım: ${formula.assumptions}`);
    }
  }

  if (pendingKnowledge.length) {
    sections.push("İnceleme notu: Eşleşen bazı bilgi kayıtları doğrulanmış kaynak koşulunu karşılamıyor; bunları kesin teknik bilgi olarak kullanmadım.");
  }

  if (!verifiedKnowledge.length && !relatedFormulas.length) {
    sections.push("Bu soruyla eşleşen, kaynakla doğrulanmış bir bilgi veya RINGTEX formül kaydı bulamadım.");
  }

  sections.push("Sınır: Bu sürüm kaynak ve formül kayıtlarından arama yapan öğretmen altyapısıdır; harici bir üretken yapay zekâ servisine bağlı değildir. Kayıt dışı teknik değer, standart veya makine ayarı uydurmaz. Soruyu daha belirli bir terim, hesaplama veya formül kimliğiyle daraltabilirsiniz.");
  return Object.freeze({
    question: cleanQuestion,
    answer: sections.join("\n\n"),
    formulaIds: relatedFormulas.map(item => item.id),
    knowledgeIds: verifiedKnowledge.map(item => item.id),
    sourceIds: [...new Set(verifiedKnowledge.flatMap(item => item.sourceIds))],
    confidence: verifiedKnowledge.length ? "SOURCE_BACKED" : relatedFormulas.length ? "FORMULA_REFERENCE" : "NO_MATCH"
  });
}
