const CATEGORIES = new Set([
  'MATERIALS',
  'YARN',
  'FABRIC',
  'PROCESS',
  'CALCULATION',
  'TESTING'
]);
const STATUSES = new Set(['DRAFT', 'REVIEWED']);

function text(value, label, max = 1000) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new TypeError(`${label} boş olmayan ve en fazla ${max} karakterlik metin olmalıdır.`);
  }
  return value.trim();
}

function calendarDate(value, label) {
  const candidate = text(value, label, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) {
    throw new TypeError(`${label} geçerli YYYY-AA-GG tarihi olmalıdır.`);
  }
  const parsed = new Date(`${candidate}T00:00:00.000Z`);
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== candidate) {
    throw new TypeError(`${label} geçerli bir takvim tarihi olmalıdır.`);
  }
  return candidate;
}

function identifier(value, label) {
  const result = text(value, label, 64);
  if (!/^[A-Z0-9][A-Z0-9._-]{1,63}$/.test(result)) {
    throw new TypeError(`${label} geçerli bir kimlik olmalıdır.`);
  }
  return result;
}

export function validateGlossaryCatalog(input, sourceCatalog = []) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Sözlük kataloğu bir nesne olmalıdır.');
  }
  if (!Array.isArray(input.entries) || input.entries.length === 0 || input.entries.length > 500) {
    throw new TypeError('Sözlük 1 ile 500 arasında terim içermelidir.');
  }
  if (!Array.isArray(sourceCatalog) || sourceCatalog.length > 1000) {
    throw new TypeError('sourceCatalog en fazla 1000 kaynak kimliği içermelidir.');
  }
  const knownSourceIds = new Set(sourceCatalog.map((sourceId) => identifier(sourceId, 'sourceCatalogId')));
  if (knownSourceIds.size !== sourceCatalog.length) {
    throw new TypeError('sourceCatalog kimlikleri benzersiz olmalıdır.');
  }

  const ids = new Set();
  const terms = new Set();
  const entries = input.entries.map((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new TypeError('Sözlük terimi bir nesne olmalıdır.');
    }
    const termId = identifier(entry.termId, 'termId');
    const term = text(entry.term, 'term', 120);
    const normalizedTerm = term.toLocaleLowerCase('tr-TR');
    if (ids.has(termId)) throw new TypeError('Sözlük kimlikleri benzersiz olmalıdır.');
    if (terms.has(normalizedTerm)) throw new TypeError('Sözlük terimleri ve diğer adları benzersiz olmalıdır.');
    ids.add(termId);
    terms.add(normalizedTerm);
    if (!CATEGORIES.has(entry.category)) throw new TypeError('Sözlük kategorisi desteklenmiyor.');
    if (!STATUSES.has(entry.reviewStatus)) throw new TypeError('Sözlük inceleme durumu desteklenmiyor.');

    const aliases = entry.aliases ?? [];
    if (!Array.isArray(aliases) || aliases.length > 20) {
      throw new TypeError('aliases en fazla 20 terim içermelidir.');
    }
    const normalizedAliases = aliases.map((alias) => text(alias, 'alias', 120));
    for (const alias of normalizedAliases) {
      const normalizedAlias = alias.toLocaleLowerCase('tr-TR');
      if (terms.has(normalizedAlias)) {
        throw new TypeError('Sözlük terimleri ve diğer adları benzersiz olmalıdır.');
      }
      terms.add(normalizedAlias);
    }
    const sourceIds = entry.sourceIds ?? [];
    if (!Array.isArray(sourceIds) || sourceIds.length > 20) {
      throw new TypeError('sourceIds en fazla 20 kimlik içermelidir.');
    }
    const normalizedSourceIds = sourceIds.map((sourceId) => identifier(sourceId, 'sourceId'));
    if (new Set(normalizedSourceIds).size !== normalizedSourceIds.length) {
      throw new TypeError('sourceIds tekrar eden kimlik içeremez.');
    }

    const relatedTermIds = entry.relatedTermIds ?? [];
    if (!Array.isArray(relatedTermIds) || relatedTermIds.length > 20) {
      throw new TypeError('relatedTermIds en fazla 20 kimlik içermelidir.');
    }
    const normalizedRelatedTermIds = relatedTermIds.map((relatedId) => identifier(relatedId, 'relatedTermId'));
    if (new Set(normalizedRelatedTermIds).size !== normalizedRelatedTermIds.length ||
        normalizedRelatedTermIds.includes(termId)) {
      throw new TypeError('İlgili terim kimlikleri tekrar edemez veya terimin kendisini gösteremez.');
    }

    let reviewedBy;
    let reviewedAt;
    if (entry.reviewStatus === 'REVIEWED') {
      if (normalizedSourceIds.length === 0) {
        throw new TypeError('İncelenmiş sözlük terimi en az bir kaynak içermelidir.');
      }
      const missingSources = normalizedSourceIds.filter((sourceId) => !knownSourceIds.has(sourceId));
      if (missingSources.length) {
        throw new TypeError(`İncelenmiş sözlük terimi kaynak kataloğunda bulunmayan kimlik içeriyor: ${missingSources.join(', ')}`);
      }
      reviewedBy = text(entry.reviewedBy, 'reviewedBy', 120);
      reviewedAt = calendarDate(entry.reviewedAt, 'reviewedAt');
    }

    return Object.freeze({
      termId,
      term,
      category: entry.category,
      definition: text(entry.definition, 'definition', 2000),
      aliases: Object.freeze(normalizedAliases),
      reviewStatus: entry.reviewStatus,
      sourceIds: Object.freeze(normalizedSourceIds),
      relatedTermIds: Object.freeze(normalizedRelatedTermIds),
      ...(reviewedBy ? { reviewedBy, reviewedAt } : {})
    });
  });

  const knownTermIds = new Set(entries.map((entry) => entry.termId));
  for (const entry of entries) {
    for (const relatedId of entry.relatedTermIds) {
      if (!knownTermIds.has(relatedId)) {
        throw new TypeError(`İlgili sözlük terimi bulunamadı: ${relatedId}`);
      }
    }
  }

  return Object.freeze({
    entries: Object.freeze(entries),
    usageScope: 'EDUCATIONAL_GLOSSARY'
  });
}

export function searchGlossary(catalog, query = '', includeDrafts = false) {
  if (!catalog || catalog.usageScope !== 'EDUCATIONAL_GLOSSARY' || !Array.isArray(catalog.entries)) {
    throw new TypeError('Geçerli sözlük kataloğu gereklidir.');
  }
  if (typeof query !== 'string' || query.length > 120) {
    throw new TypeError('Sözlük araması en fazla 120 karakter olmalıdır.');
  }
  if (typeof includeDrafts !== 'boolean') {
    throw new TypeError('includeDrafts boolean olmalıdır.');
  }
  const trimmedQuery = query.trim();
  const normalize = (value) => value.toLocaleLowerCase('tr-TR')
    .normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')
    .replace(/[ı]/g, 'i').replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim();
  const tokens = normalize(trimmedQuery).split(/\\s+/).filter(Boolean);
  const visible = catalog.entries.filter((entry) => includeDrafts || entry.reviewStatus === 'REVIEWED');
  if (!trimmedQuery) return visible;
  const ranked = visible.map((entry) => {
    const fields = [entry.term, ...entry.aliases].map(normalize);
    const definition = normalize(entry.definition);
    const allText = [...fields, definition].join(' ');
    if (!tokens.every((token) => allText.includes(token))) return null;
    let score = 0;
    for (const field of fields) {
      if (field === normalize(trimmedQuery)) score += 100;
      else if (field.startsWith(normalize(trimmedQuery))) score += 60;
      else if (field.includes(normalize(trimmedQuery))) score += 40;
      else score += tokens.reduce((sum, token) => sum + (field.includes(token) ? 8 : 0), 0);
    }
    score += tokens.reduce((sum, token) => sum + (definition.includes(token) ? 1 : 0), 0);
    return { entry, score };
  }).filter(Boolean);
  return ranked.sort((a, b) => b.score - a.score).map(({ entry }) => entry);
}


export function sortGlossaryEntries(entries) {
  if (!Array.isArray(entries) || entries.some((entry) =>
    !entry || typeof entry !== 'object' || typeof entry.term !== 'string'
  )) {
    throw new TypeError('Sıralama için terim dizisi gereklidir.');
  }
  return [...entries].sort((left, right) => left.term.localeCompare(right.term, 'tr'));
}
