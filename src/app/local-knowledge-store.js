import {
  buildKnowledgeSnapshot,
  validateKnowledgeSource,
  validateTechnicalClaim,
  searchKnowledgeSnapshot
} from '../core/technical-knowledge.mjs';
import {
  buildMachineReferenceSnapshot,
  validateMachineReference,
  searchMachineReferences
} from '../core/machine-reference.mjs';

const STORAGE_KEY = 'burteks-ai.knowledge.drafts.v1';

export function createLocalKnowledgeStore(storage) {
  if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
    throw new TypeError('Yerel bilgi deposu getItem ve setItem desteklemelidir.');
  }

  function load() {
    const raw = storage.getItem(STORAGE_KEY);
    let parsed = { sources: [], claims: [], machineReferences: [] };
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error('Yerel teknik bilgi taslakları okunamadı; veri biçimi geçersiz.');
      }
    }
    const knowledge = buildKnowledgeSnapshot(parsed);
    const machines = buildMachineReferenceSnapshot(
      knowledge.sources,
      Array.isArray(parsed.machineReferences) ? parsed.machineReferences : []
    );
    return Object.freeze({
      ...knowledge,
      machineReferences: machines.machineReferences
    });
  }

  function save(knowledgeData, machineReferences = []) {
    const knowledge = buildKnowledgeSnapshot(knowledgeData);
    const machines = buildMachineReferenceSnapshot(knowledge.sources, machineReferences);
    const combined = Object.freeze({
      ...knowledge,
      machineReferences: machines.machineReferences
    });
    storage.setItem(STORAGE_KEY, JSON.stringify({
      sources: combined.sources,
      claims: combined.claims,
      machineReferences: combined.machineReferences
    }));
    return combined;
  }

  return Object.freeze({
    load,

    addSource(input) {
      const current = load();
      const source = validateKnowledgeSource(input);
      if (current.sources.some((item) => item.sourceId === source.sourceId)) {
        throw new TypeError('Bu kaynak kimliği zaten kayıtlı.');
      }
      return save({
        sources: [...current.sources, source],
        claims: current.claims
      }, current.machineReferences);
    },

    addClaim(input) {
      const current = load();
      const claim = validateTechnicalClaim(input);
      if (current.claims.some((item) => item.claimId === claim.claimId)) {
        throw new TypeError('Bu teknik iddia kimliği zaten kayıtlı.');
      }
      return save({
        sources: current.sources,
        claims: [...current.claims, claim]
      }, current.machineReferences);
    },

    search(query = '', includeUnverified = false) {
      const snapshot = load();
      const filters = { includeUnverified };
      if (typeof query === 'string' && query.trim()) filters.query = query.trim();
      return searchKnowledgeSnapshot(snapshot, filters);
    },

    addMachineReference(input) {
      const current = load();
      const reference = validateMachineReference(input);
      if (current.machineReferences.some((item) => item.machineRefId === reference.machineRefId)) {
        throw new TypeError('Bu makine referansı kimliği zaten kayıtlı.');
      }
      return save({
        sources: current.sources,
        claims: current.claims
      }, [...current.machineReferences, reference]);
    },

    searchMachineReferences(query = '', includeUnverified = false) {
      const snapshot = load();
      return searchMachineReferences(
        buildMachineReferenceSnapshot(snapshot.sources, snapshot.machineReferences),
        query,
        includeUnverified
      );
    }
  });
}
