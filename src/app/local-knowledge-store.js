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
import { TEXTILE_GLOSSARY } from './glossary-catalog.js';
import { TEXTILE_GLOSSARY_SOURCES } from './glossary-sources.js';

const STORAGE_KEY = 'burteks-ai.knowledge.drafts.v1';
const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

export function createLocalKnowledgeStore(storage, { seedDefaults = false } = {}) {
  if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
    throw new TypeError('Yerel bilgi deposu getItem ve setItem desteklemelidir.');
  }

  function migrateStoredSnapshot(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      throw new TypeError('Yerel teknik bilgi anlık görüntüsü geçersiz.');
    }
    // Earlier installations stored sources/claims without an explicit schemaVersion
    // and before machineReferences existed. Treat that exact shape as legacy v0.
    const version = input.schemaVersion === undefined ? 0 : input.schemaVersion;
    if (![0, 1].includes(version)) {
      throw new TypeError('Yerel teknik bilgi şema sürümü desteklenmiyor.');
    }
    if (!Array.isArray(input.sources) || !Array.isArray(input.claims)) {
      throw new TypeError('Yerel teknik bilgi kaynak ve iddia listeleri geçersiz.');
    }
    const machineReferences = input.machineReferences === undefined && version === 0
      ? []
      : input.machineReferences;
    if (!Array.isArray(machineReferences)) {
      throw new TypeError('Yerel makine referans listesi geçersiz.');
    }
    return {
      schemaVersion: 1,
      sources: input.sources,
      claims: input.claims,
      machineReferences
    };
  }

  function load() {
    let raw;
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch {
      throw new Error('Yerel teknik bilgi taslakları depodan okunamadı; mevcut veri korunuyor.');
    }
    let parsed = { schemaVersion: 1, sources: [], claims: [], machineReferences: [] };
    if (raw === null && seedDefaults) {
      const subjectTypes = {
        MATERIALS: 'MATERIAL',
        YARN: 'MATERIAL',
        FABRIC: 'MATERIAL',
        CALCULATION: 'FORMULA',
        PROCESS: 'TEXTILE_PROCESS',
        TESTING: 'TEST_METHOD'
      };
      const initialClaims = TEXTILE_GLOSSARY.entries.map((entry) => ({
        claimId: 'CLM-' + entry.termId,
        subjectType: subjectTypes[entry.category] || 'MATERIAL',
        subjectId: entry.termId,
        claimType: 'DEFINITION',
        statement: entry.definition,
        sourceIds: entry.sourceIds,
        reviewStatus: 'UNVERIFIED',
        confidence: 'LOW'
      }));
      const initial = buildKnowledgeSnapshot({
        sources: TEXTILE_GLOSSARY_SOURCES,
        claims: initialClaims
      });
      parsed = {
        schemaVersion: 1,
        sources: initial.sources,
        claims: initial.claims,
        machineReferences: []
      };
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      } catch (error) {
        throw new Error('İlk teknik bilgi taslakları depoya kaydedilemedi; mevcut veri korunuyor. ' + (error?.message || 'Depolama erişimi başarısız.'));
      }
    } else if (raw !== null) {
      try {
        parsed = migrateStoredSnapshot(JSON.parse(raw));
      } catch (error) {
        if (error instanceof SyntaxError) {
          throw new Error('Yerel teknik bilgi taslakları okunamadı; veri biçimi geçersiz.');
        }
        throw error;
      }
    }
    const knowledge = buildKnowledgeSnapshot(parsed);
    const machines = buildMachineReferenceSnapshot(
      knowledge.sources,
      parsed.machineReferences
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
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify({
        schemaVersion: 1,
        sources: combined.sources,
        claims: combined.claims,
        machineReferences: combined.machineReferences
      }));
    } catch (error) {
      throw new Error('Teknik bilgi taslakları kaydedilemedi; önceki kayıt korunuyor. ' + (error?.message || 'Depolama erişimi başarısız.'));
    }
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

    reviewClaim(claimId, reviewedBy, reviewedAt) {
      const current = load();
      const existing = current.claims.find((item) => item.claimId === claimId);
      if (!existing) throw new TypeError('İncelenecek teknik iddia bulunamadı.');
      const updated = current.claims.map((item) => item.claimId === claimId
        ? validateTechnicalClaim({
            ...item,
            reviewStatus: 'REVIEWED',
            reviewedBy,
            reviewedAt
          })
        : item);
      return save({
        sources: current.sources,
        claims: updated
      }, current.machineReferences);
    },

    revokeClaimReview(claimId) {
      const current = load();
      const existing = current.claims.find((item) => item.claimId === claimId);
      if (!existing) throw new TypeError('İncelemesi geri alınacak teknik iddia bulunamadı.');
      const updated = current.claims.map((item) => {
        if (item.claimId !== claimId) return item;
        const { reviewedBy, reviewedAt, ...rest } = item;
        return validateTechnicalClaim({ ...rest, reviewStatus: 'UNVERIFIED' });
      });
      return save({
        sources: current.sources,
        claims: updated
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
    },

    clear() {
      return save({ sources: [], claims: [] }, []);
    },

    exportData() {
      const snapshot = load();
      return JSON.stringify({
        format: 'BURTEKS_AI_EDUCATIONAL_DRAFTS',
        schemaVersion: 1,
        usageScope: 'EDUCATIONAL_REFERENCE',
        sources: snapshot.sources,
        claims: snapshot.claims,
        machineReferences: snapshot.machineReferences
      }, null, 2);
    },

    importData(raw, mode = 'merge') {
      if (typeof raw !== 'string' || new TextEncoder().encode(raw).byteLength > MAX_IMPORT_BYTES) {
        throw new TypeError('İçe aktarma verisi geçerli metin olmalı ve 2 MB sınırını aşmamalıdır.');
      }
      if (!['merge', 'replace'].includes(mode)) {
        throw new TypeError('İçe aktarma modu merge veya replace olmalıdır.');
      }
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new TypeError('İçe aktarma dosyası geçerli JSON değil.');
      }
      const backupVersion = parsed?.schemaVersion === undefined ? 0 : parsed.schemaVersion;
      if (!parsed || parsed.format !== 'BURTEKS_AI_EDUCATIONAL_DRAFTS' ||
          ![0, 1].includes(backupVersion) || parsed.usageScope !== 'EDUCATIONAL_REFERENCE') {
        throw new TypeError('Dosya BURTEKS-AI eğitim taslak yedeği biçiminde değil.');
      }
      const backupMachineReferences = parsed.machineReferences === undefined && backupVersion === 0
        ? []
        : parsed.machineReferences;
      if (!Array.isArray(parsed.sources) || !Array.isArray(parsed.claims) ||
          !Array.isArray(backupMachineReferences)) {
        throw new TypeError('Yedek kaynak, iddia ve makine referansı dizilerini içermelidir.');
      }

      const current = mode === 'replace'
        ? { sources: [], claims: [], machineReferences: [] }
        : load();
      const importedClaims = (Array.isArray(parsed.claims) ? parsed.claims : []).map((claim) => {
        const { reviewedBy, reviewedAt, ...rest } = claim;
        return { ...rest, reviewStatus: 'UNVERIFIED' };
      });
      const importedMachines = backupMachineReferences.map((machine) => {
        const { reviewedBy, reviewedAt, ...rest } = machine;
        return { ...rest, reviewStatus: 'UNVERIFIED' };
      });

      function mergeById(existing, incoming, key) {
        const merged = new Map(existing.map((item) => [item[key], item]));
        const importedIds = new Set();
        for (const item of incoming) {
          const id = item[key];
          if (importedIds.has(id)) {
            throw new TypeError(`Yedek içinde yinelenen kimlik bulundu: ${id}`);
          }
          importedIds.add(id);
          const existingItem = merged.get(id);
          if (existingItem && JSON.stringify(existingItem) !== JSON.stringify(item)) {
            throw new TypeError(`Aynı kimlikte farklı kayıt bulundu: ${id}`);
          }
          if (!existingItem) merged.set(id, item);
        }
        return [...merged.values()];
      }

      return save({
        sources: mergeById(current.sources, Array.isArray(parsed.sources) ? parsed.sources : [], 'sourceId'),
        claims: mergeById(current.claims, importedClaims, 'claimId')
      }, mergeById(current.machineReferences, importedMachines, 'machineRefId'));
    }
  });
}
