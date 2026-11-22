import { searchKnowledgeSnapshot } from './technical-knowledge.mjs';

function requiredText(value, name, maxLength = 500) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new TypeError(`${name} boş olmayan ve en fazla ${maxLength} karakterlik metin olmalıdır.`);
  }
  return value.trim();
}

function validDate(value, name) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError(`${name} YYYY-AA-GG biçiminde olmalıdır.`);
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new TypeError(`${name} geçerli bir tarih olmalıdır.`);
  }
  return value;
}

export function buildTechnicalTeacherContext(snapshot, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Öğretmen sorgusu bir nesne olmalıdır.');
  }
  const query = requiredText(input.query, 'query', 120);
  const asOf = validDate(input.asOf ?? new Date().toISOString().slice(0, 10), 'asOf');
  const results = searchKnowledgeSnapshot(snapshot, {
    query,
    subjectType: input.subjectType,
    claimType: input.claimType,
    subjectId: input.subjectId,
    includeUnverified: false
  });

  const eligible = results.filter(({ claim }) =>
    (!claim.validFrom || claim.validFrom <= asOf) &&
    (!claim.validTo || claim.validTo >= asOf)
  );

  const evidence = eligible.map(({ claim, sources }) => Object.freeze({
    claimId: claim.claimId,
    subjectType: claim.subjectType,
    subjectId: claim.subjectId,
    claimType: claim.claimType,
    statement: claim.statement,
    confidence: claim.confidence,
    sources: Object.freeze(sources.map((source) => Object.freeze({
      sourceId: source.sourceId,
      title: source.title,
      publisher: source.publisher,
      sourceType: source.sourceType,
      version: source.version,
      sourceUrl: source.sourceUrl
    })))
  }));

  const hasEvidence = evidence.length > 0;
  return Object.freeze({
    query,
    asOf,
    status: hasEvidence ? 'GROUNDED_EVIDENCE_AVAILABLE' : 'INSUFFICIENT_VERIFIED_EVIDENCE',
    evidence: Object.freeze(evidence),
    excludedOutOfDateCount: results.length - eligible.length,
    responseRules: Object.freeze([
      'Yalnızca sağlanan incelenmiş kanıtları kullan.',
      'Teknik iddiaları kaynak kimlikleriyle açıkça ilişkilendir.',
      'Kanıt yetersizse bunu belirt; bilgi uydurma.',
      'Eğitim ve teknik referans kapsamının dışına çıkma.',
      'Canlı fabrika operasyonu, makine kontrolü veya üretim talimatı üretme.'
    ]),
    usageScope: 'EDUCATIONAL_TEACHING_CONTEXT'
  });
}

export function validateTeacherCitations(context, citationIds) {
  if (!context || typeof context !== 'object' ||
      context.usageScope !== 'EDUCATIONAL_TEACHING_CONTEXT' ||
      !Array.isArray(context.evidence)) {
    throw new TypeError('Geçerli öğretmen bağlamı gereklidir.');
  }
  if (!Array.isArray(citationIds)) throw new TypeError('citationIds bir dizi olmalıdır.');
  const allowed = new Set();
  for (const item of context.evidence) {
    allowed.add(item.claimId);
    for (const source of item.sources) allowed.add(source.sourceId);
  }
  const normalized = citationIds.map((id) => requiredText(id, 'citationId', 64));
  if (new Set(normalized).size !== normalized.length) {
    throw new TypeError('Atıf kimlikleri tekrar edemez.');
  }
  const unsupported = normalized.filter((id) => !allowed.has(id));
  if (unsupported.length) {
    throw new TypeError(`Bağlamda bulunmayan atıf: ${unsupported.join(', ')}`);
  }
  return Object.freeze({
    valid: true,
    citations: Object.freeze(normalized),
    usageScope: 'GROUNDED_TEACHER_RESPONSE'
  });
}
