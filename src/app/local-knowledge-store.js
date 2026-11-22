import {
  buildKnowledgeSnapshot,
  validateKnowledgeSource,
  validateTechnicalClaim,
  searchKnowledgeSnapshot
} from '../core/technical-knowledge.mjs';

const STORAGE_KEY = 'burteks-ai.knowledge.drafts.v1';

export function createLocalKnowledgeStore(storage) {
  if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
    throw new TypeError('Yerel bilgi deposu getItem ve setItem desteklemelidir.');
  }

  function load() {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return buildKnowledgeSnapshot({ sources: [], claims: [] });
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error('Yerel teknik bilgi taslakları okunamadı; veri biçimi geçersiz.');
    }
    return buildKnowledgeSnapshot(parsed);
  }

  function save(snapshot) {
    storage.setItem(STORAGE_KEY, JSON.stringify({
      sources: snapshot.sources,
      claims: snapshot.claims
    }));
    return snapshot;
  }

  return Object.freeze({
    load,

    addSource(input) {
      const current = load();
      const source = validateKnowledgeSource(input);
      if (current.sources.some((item) => item.sourceId === source.sourceId)) {
        throw new TypeError('Bu kaynak kimliği zaten kayıtlı.');
      }
      return save(buildKnowledgeSnapshot({
        sources: [...current.sources, source],
        claims: current.claims
      }));
    },

    addClaim(input) {
      const current = load();
      const claim = validateTechnicalClaim(input);
      if (current.claims.some((item) => item.claimId === claim.claimId)) {
        throw new TypeError('Bu teknik iddia kimliği zaten kayıtlı.');
      }
      return save(buildKnowledgeSnapshot({
        sources: current.sources,
        claims: [...current.claims, claim]
      }));
    },

    search(query = '', includeUnverified = false) {
      const snapshot = load();
      const filters = { includeUnverified };
      if (typeof query === 'string' && query.trim()) filters.query = query.trim();
      return searchKnowledgeSnapshot(snapshot, filters);
    }
  });
}
