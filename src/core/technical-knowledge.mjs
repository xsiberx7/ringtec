const SOURCE_TYPES = new Set([
  'STANDARD',
  'MANUFACTURER_DOCUMENT',
  'TEXTBOOK',
  'RESEARCH',
  'INTERNAL_TRAINING',
  'OTHER'
]);

const SUBJECT_TYPES = new Set([
  'TEXTILE_PROCESS',
  'MATERIAL',
  'MACHINE_FAMILY',
  'MACHINE_COMPONENT',
  'FORMULA',
  'TEST_METHOD'
]);

const CLAIM_TYPES = new Set([
  'DEFINITION',
  'PROPERTY',
  'PARAMETER',
  'PROCESS_EXPLANATION',
  'SAFETY_NOTE',
  'MAINTENANCE_REFERENCE'
]);

const REVIEW_STATES = new Set(['UNVERIFIED', 'REVIEWED', 'REJECTED']);
const CONFIDENCE_LEVELS = new Set(['LOW', 'MEDIUM', 'HIGH']);

function requireObject(value, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`${name} bir nesne olmalıdır.`);
  }
}

function requiredText(value, name, maxLength = 500) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new TypeError(`${name} boş olmayan ve en fazla ${maxLength} karakterlik metin olmalıdır.`);
  }
  return value.trim();
}

function identifier(value, name) {
  const id = requiredText(value, name, 64);
  if (!/^[A-Z0-9][A-Z0-9._-]{1,63}$/.test(id)) {
    throw new TypeError(`${name} geçerli bir teknik kimlik biçiminde olmalıdır.`);
  }
  return id;
}

function optionalDate(value, name) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError(`${name} YYYY-AA-GG biçiminde olmalıdır.`);
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) {
    throw new TypeError(`${name} geçerli bir takvim tarihi olmalıdır.`);
  }
  return value;
}

function enumValue(value, allowed, name, fallback) {
  const selected = value ?? fallback;
  if (!allowed.has(selected)) {
    throw new TypeError(`${name} desteklenen değerlerden biri olmalıdır.`);
  }
  return selected;
}

export function validateKnowledgeSource(input) {
  requireObject(input, 'Kaynak');
  const sourceType = enumValue(input.sourceType, SOURCE_TYPES, 'sourceType');
  const source = {
    sourceId: identifier(input.sourceId, 'sourceId'),
    title: requiredText(input.title, 'title', 240),
    publisher: requiredText(input.publisher, 'publisher', 160),
    sourceType
  };

  if (input.version !== undefined) source.version = requiredText(input.version, 'version', 80);
  if (input.scopeNote !== undefined) source.scopeNote = requiredText(input.scopeNote, 'scopeNote', 500);
  if (input.accessNote !== undefined) source.accessNote = requiredText(input.accessNote, 'accessNote', 500);
  if (input.publishedAt !== undefined) {
    source.publishedAt = optionalDate(input.publishedAt, 'publishedAt');
  }
  if (input.sourceUrl !== undefined && input.sourceUrl !== '') {
    let parsed;
    try {
      parsed = new URL(input.sourceUrl);
    } catch {
      throw new TypeError('sourceUrl geçerli bir HTTP(S) adresi olmalıdır.');
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new TypeError('sourceUrl yalnızca HTTP(S) adresi olabilir.');
    }
    source.sourceUrl = parsed.toString();
  }

  return Object.freeze({ ...source, usageScope: 'EDUCATIONAL_REFERENCE' });
}

export function validateTechnicalClaim(input) {
  requireObject(input, 'Teknik iddia');
  const sourceIds = input.sourceIds;
  if (!Array.isArray(sourceIds) || sourceIds.length === 0 || sourceIds.length > 20) {
    throw new TypeError('sourceIds en az bir ve en fazla 20 kaynak kimliği içermelidir.');
  }
  const normalizedSourceIds = [...new Set(sourceIds.map((id) => identifier(id, 'sourceId')))];
  if (normalizedSourceIds.length !== sourceIds.length) {
    throw new TypeError('sourceIds tekrar eden kimlik içeremez.');
  }

  const reviewStatus = enumValue(
    input.reviewStatus,
    REVIEW_STATES,
    'reviewStatus',
    'UNVERIFIED'
  );
  const confidence = enumValue(
    input.confidence,
    CONFIDENCE_LEVELS,
    'confidence',
    'LOW'
  );
  const validFrom = optionalDate(input.validFrom, 'validFrom');
  const validTo = optionalDate(input.validTo, 'validTo');
  if (validFrom && validTo && validTo < validFrom) {
    throw new TypeError('validTo, validFrom tarihinden önce olamaz.');
  }

  const claim = {
    claimId: identifier(input.claimId, 'claimId'),
    subjectType: enumValue(input.subjectType, SUBJECT_TYPES, 'subjectType'),
    subjectId: identifier(input.subjectId, 'subjectId'),
    claimType: enumValue(input.claimType, CLAIM_TYPES, 'claimType'),
    statement: requiredText(input.statement, 'statement', 2000),
    sourceIds: Object.freeze(normalizedSourceIds),
    reviewStatus,
    confidence
  };

  if (validFrom) claim.validFrom = validFrom;
  if (validTo) claim.validTo = validTo;

  if (reviewStatus === 'REVIEWED') {
    claim.reviewedBy = requiredText(input.reviewedBy, 'reviewedBy', 120);
    claim.reviewedAt = optionalDate(input.reviewedAt, 'reviewedAt');
    if (!claim.reviewedAt) {
      throw new TypeError('REVIEWED kayıt için reviewedAt zorunludur.');
    }
  }

  return Object.freeze({ ...claim, usageScope: 'EDUCATIONAL_REFERENCE' });
}


export function buildKnowledgeSnapshot(input) {
  requireObject(input, 'Bilgi anlık görüntüsü');
  if (!Array.isArray(input.sources) || !Array.isArray(input.claims)) {
    throw new TypeError('sources ve claims dizileri zorunludur.');
  }

  const sources = input.sources.map(validateKnowledgeSource);
  const sourceIds = new Set();
  for (const source of sources) {
    if (sourceIds.has(source.sourceId)) {
      throw new TypeError('Kaynak kimlikleri benzersiz olmalıdır.');
    }
    sourceIds.add(source.sourceId);
  }

  const claims = input.claims.map(validateTechnicalClaim);
  const claimIds = new Set();
  for (const claim of claims) {
    if (claimIds.has(claim.claimId)) {
      throw new TypeError('Teknik iddia kimlikleri benzersiz olmalıdır.');
    }
    claimIds.add(claim.claimId);
    for (const sourceId of claim.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        throw new TypeError(`Teknik iddia kaynağı bulunamadı: ${sourceId}`);
      }
    }
  }

  return Object.freeze({
    schemaVersion: 1,
    usageScope: 'EDUCATIONAL_REFERENCE',
    sources: Object.freeze(sources),
    claims: Object.freeze(claims)
  });
}

export function searchKnowledgeSnapshot(snapshot, filters = {}) {
  requireObject(snapshot, 'Bilgi anlık görüntüsü');
  requireObject(filters, 'Arama filtreleri');
  if (snapshot.usageScope !== 'EDUCATIONAL_REFERENCE' ||
      !Array.isArray(snapshot.sources) || !Array.isArray(snapshot.claims)) {
    throw new TypeError('Geçerli eğitim amaçlı bilgi anlık görüntüsü gereklidir.');
  }
  if (filters.includeUnverified !== undefined && typeof filters.includeUnverified !== 'boolean') {
    throw new TypeError('includeUnverified boolean olmalıdır.');
  }

  const query = filters.query === undefined ? '' : requiredText(filters.query, 'query', 120).toLocaleLowerCase('tr-TR');
  const includeUnverified = filters.includeUnverified === true;
  const sourceMap = new Map(snapshot.sources.map((source) => [source.sourceId, source]));

  return snapshot.claims
    .filter((claim) => claim.reviewStatus !== 'REJECTED')
    .filter((claim) => claim.reviewStatus === 'REVIEWED' || (includeUnverified && claim.reviewStatus === 'UNVERIFIED'))
    .filter((claim) => !filters.subjectType || claim.subjectType === filters.subjectType)
    .filter((claim) => !filters.claimType || claim.claimType === filters.claimType)
    .filter((claim) => !filters.subjectId || claim.subjectId === filters.subjectId)
    .filter((claim) => !query ||
      claim.statement.toLocaleLowerCase('tr-TR').includes(query) ||
      claim.subjectId.toLocaleLowerCase('tr-TR').includes(query))
    .map((claim) => Object.freeze({
      claim,
      sources: Object.freeze(claim.sourceIds.map((sourceId) => sourceMap.get(sourceId)))
    }));
}
