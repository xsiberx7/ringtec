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
      sourceUrl: source.sourceUrl,
      scopeNote: source.scopeNote,
      accessNote: source.accessNote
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


export function buildGroundedTeacherRequest(context) {
  if (!context || typeof context !== 'object' ||
      context.usageScope !== 'EDUCATIONAL_TEACHING_CONTEXT' ||
      !Array.isArray(context.evidence) ||
      typeof context.query !== 'string' ||
      typeof context.asOf !== 'string') {
    throw new TypeError('Geçerli ve kaynakları doğrulanmış öğretmen bağlamı gereklidir.');
  }

  if (context.status !== 'GROUNDED_EVIDENCE_AVAILABLE' || context.evidence.length === 0) {
    return Object.freeze({
      mode: 'NO_GENERATION',
      query: context.query,
      asOf: context.asOf,
      reason: 'INSUFFICIENT_VERIFIED_EVIDENCE',
      userMessage: 'İncelenmiş ve geçerliliği uygun kaynaklı kanıt bulunamadı; yanıt üretilmedi.',
      evidence: Object.freeze([]),
      usageScope: 'GROUNDED_TEACHER_REQUEST'
    });
  }

  const evidence = context.evidence.map((item) => {
    if (!item || typeof item.claimId !== 'string' ||
        typeof item.statement !== 'string' ||
        !Array.isArray(item.sources) || item.sources.length === 0) {
      throw new TypeError('Öğretmen kanıtı iddia ve en az bir kaynak içermelidir.');
    }
    return Object.freeze({
      claimId: item.claimId,
      subjectType: item.subjectType,
      subjectId: item.subjectId,
      claimType: item.claimType,
      statement: item.statement,
      confidence: item.confidence,
      sources: Object.freeze(item.sources.map((source) => Object.freeze({
        sourceId: source.sourceId,
        title: source.title,
        publisher: source.publisher,
        sourceType: source.sourceType,
        version: source.version,
        sourceUrl: source.sourceUrl,
        scopeNote: source.scopeNote,
        accessNote: source.accessNote
      })))
    });
  });

  return Object.freeze({
    mode: 'GROUNDED_GENERATION',
    query: context.query,
    asOf: context.asOf,
    systemInstructions: context.responseRules,
    evidence: Object.freeze(evidence),
    citationPolicy: Object.freeze({
      required: true,
      allowedIds: Object.freeze([...new Set(evidence.flatMap((item) => [
        item.claimId,
        ...item.sources.map((source) => source.sourceId)
      ]))]),
      unsupportedClaims: 'DO_NOT_INVENT',
      insufficientEvidence: 'REFUSE_TO_GUESS'
    }),
    usageScope: 'GROUNDED_TEACHER_REQUEST'
  });
}


export function validateGroundedTeacherAnswer(context, response) {
  if (!response || typeof response !== 'object' || Array.isArray(response)) {
    throw new TypeError('Öğretmen yanıtı bir nesne olmalıdır.');
  }
  if (!context || context.status !== 'GROUNDED_EVIDENCE_AVAILABLE' ||
      !Array.isArray(context.evidence) || context.evidence.length === 0) {
    throw new TypeError('Doğrulanmış kanıt olmadan öğretmen yanıtı kabul edilmez.');
  }
  const answer = requiredText(response.answer, 'answer', 8000);
  if (!Array.isArray(response.citationIds) || response.citationIds.length === 0) {
    throw new TypeError('Kaynaklı öğretmen yanıtı en az bir atıf içermelidir.');
  }
  if (response.citationIds.length > 128) {
    throw new TypeError('Öğretmen yanıtı en fazla 128 atıf kimliği içerebilir.');
  }
  const citationResult = validateTeacherCitations(context, response.citationIds);
  const sourceIds = new Set(context.evidence.flatMap((item) => item.sources.map((source) => source.sourceId)));
  if (!citationResult.citations.some((id) => sourceIds.has(id))) {
    throw new TypeError('Yanıt en az bir kaynak kimliğine doğrudan atıf yapmalıdır.');
  }
  return Object.freeze({
    answer,
    citations: citationResult.citations,
    usageScope: 'VALIDATED_GROUNDED_TEACHER_ANSWER'
  });
}
