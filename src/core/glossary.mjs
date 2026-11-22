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

function identifier(value, label) {
  const result = text(value, label, 64);
  if (!/^[A-Z0-9][A-Z0-9._-]{1,63}$/.test(result)) {
    throw new TypeError(`${label} geçerli bir kimlik olmalıdır.`);
  }
  return result;
}

export function validateGlossaryCatalog(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('Sözlük kataloğu bir nesne olmalıdır.');
  }
  if (!Array.isArray(input.entries) || input.entries.length === 0 || input.entries.length > 500) {
    throw new TypeError('Sözlük 1 ile 500 arasında terim içermelidir.');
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
    if (terms.has(normalizedTerm)) throw new TypeError('Sözlük terimleri benzersiz olmalıdır.');
    ids.add(termId);
    terms.add(normalizedTerm);
    if (!CATEGORIES.has(entry.category)) throw new TypeError('Sözlük kategorisi desteklenmiyor.');
    if (!STATUSES.has(entry.reviewStatus)) throw new TypeError('Sözlük inceleme durumu desteklenmiyor.');

    const aliases = entry.aliases ?? [];
    if (!Array.isArray(aliases)) throw new TypeError('aliases bir dizi olmalıdır.');
    const normalizedAliases = aliases.map((alias) => text(alias, 'alias', 120));
    const sourceIds = entry.sourceIds ?? [];
    if (!Array.isArray(sourceIds)) throw new TypeError('sourceIds bir dizi olmalıdır.');
    const normalizedSourceIds = sourceIds.map((sourceId) => identifier(sourceId, 'sourceId'));

    let reviewedBy;
    let reviewedAt;
    if (entry.reviewStatus === 'REVIEWED') {
      if (normalizedSourceIds.length === 0) {
        throw new TypeError('İncelenmiş sözlük terimi en az bir kaynak içermelidir.');
      }
      reviewedBy = text(entry.reviewedBy, 'reviewedBy', 120);
      reviewedAt = text(entry.reviewedAt, 'reviewedAt', 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt) ||
          new Date(`${reviewedAt}T00:00:00.000Z`).toISOString().slice(0, 10) !== reviewedAt) {
        throw new TypeError('reviewedAt geçerli YYYY-AA-GG tarihi olmalıdır.');
      }
    }

    return Object.freeze({
      termId,
      term,
      category: entry.category,
      definition: text(entry.definition, 'definition', 2000),
      aliases: Object.freeze(normalizedAliases),
      reviewStatus: entry.reviewStatus,
      sourceIds: Object.freeze(normalizedSourceIds),
      ...(reviewedBy ? { reviewedBy, reviewedAt } : {})
    });
  });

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
  const needle = query.trim().toLocaleLowerCase('tr-TR');
  return catalog.entries.filter((entry) => {
    if (!includeDrafts && entry.reviewStatus !== 'REVIEWED') return false;
    if (!needle) return true;
    const haystack = [entry.term, entry.definition, ...entry.aliases]
      .join(' ')
      .toLocaleLowerCase('tr-TR');
    return haystack.includes(needle);
  });
}
