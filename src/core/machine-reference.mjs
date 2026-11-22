import { validateKnowledgeSource } from './technical-knowledge.mjs';

const MACHINE_FAMILIES = new Set([
  'RING_SPINNING',
  'ROTOR_SPINNING',
  'AIR_JET_SPINNING',
  'WEAVING',
  'CIRCULAR_KNITTING',
  'FLAT_KNITTING',
  'DYEING_FINISHING',
  'TEXTILE_TESTING'
]);

function object(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`${label} bir nesne olmalıdır.`);
  }
}

function text(value, label, max = 600) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new TypeError(`${label} boş olmayan ve en fazla ${max} karakterlik metin olmalıdır.`);
  }
  return value.trim();
}

function identifier(value, label) {
  const id = text(value, label, 64);
  if (!/^[A-Z0-9][A-Z0-9._-]{1,63}$/.test(id)) {
    throw new TypeError(`${label} geçerli bir kimlik biçiminde olmalıdır.`);
  }
  return id;
}

function review(input) {
  const status = input.reviewStatus ?? 'UNVERIFIED';
  if (!['UNVERIFIED', 'REVIEWED', 'REJECTED'].includes(status)) {
    throw new TypeError('reviewStatus desteklenen bir değer olmalıdır.');
  }
  if (status === 'REVIEWED') {
    const reviewer = text(input.reviewedBy, 'reviewedBy', 120);
    const date = text(input.reviewedAt, 'reviewedAt', 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        new Date(`${date}T00:00:00.000Z`).toISOString().slice(0, 10) !== date) {
      throw new TypeError('reviewedAt geçerli YYYY-AA-GG tarihi olmalıdır.');
    }
    return { reviewStatus: status, reviewedBy: reviewer, reviewedAt: date };
  }
  if (input.reviewedBy !== undefined || input.reviewedAt !== undefined) {
    throw new TypeError('İnceleme bilgileri yalnızca REVIEWED kayıtlarda bulunabilir.');
  }
  return { reviewStatus: status };
}

function sourceIds(values) {
  if (!Array.isArray(values) || values.length === 0 || values.length > 20) {
    throw new TypeError('sourceIds en az bir ve en fazla 20 kaynak içermelidir.');
  }
  const ids = values.map((value) => identifier(value, 'sourceId'));
  if (new Set(ids).size !== ids.length) throw new TypeError('sourceIds tekrar edemez.');
  return Object.freeze(ids);
}

function rejectOperationalFields(input) {
  const forbidden = [
    'controlCommands',
    'operatingInstructions',
    'operationalParameters',
    'machineSetpoints',
    'setpoints',
    'speedSettings',
    'controlParameters',
    'startStopCommands',
    'operationalSteps',
    'liveTelemetry'
  ];
  if (forbidden.some((key) => Object.hasOwn(input, key))) {
    throw new TypeError('Makine kontrolü, çalışma talimatı, setpoint veya canlı telemetri alanları kabul edilmez.');
  }
}

export function validateMachineReference(input) {
  object(input, 'Makine teknik referansı');
  rejectOperationalFields(input);
  if (!MACHINE_FAMILIES.has(input.machineFamily)) {
    throw new TypeError('machineFamily desteklenen makine ailelerinden biri olmalıdır.');
  }
  if (!Array.isArray(input.components) || input.components.length === 0 || input.components.length > 60) {
    throw new TypeError('Makine referansı 1 ile 60 arasında bileşen özeti içermelidir.');
  }

  const machineRefId = identifier(input.machineRefId, 'machineRefId');
  const normalizedComponents = input.components.map((component) => {
    object(component, 'machineComponent');
    rejectOperationalFields(component);
    return Object.freeze({
      componentId: identifier(component.componentId, 'componentId'),
      title: text(component.title, 'component.title', 160),
      educationalRole: text(component.educationalRole, 'component.educationalRole', 1000),
      sourceIds: sourceIds(component.sourceIds)
    });
  });
  if (new Set(normalizedComponents.map((component) => component.componentId)).size !== normalizedComponents.length) {
    throw new TypeError('Bileşen kimlikleri benzersiz olmalıdır.');
  }

  return Object.freeze({
    machineRefId,
    machineFamily: input.machineFamily,
    title: text(input.title, 'title', 180),
    overview: text(input.overview, 'overview', 1600),
    sourceIds: sourceIds(input.sourceIds),
    components: Object.freeze(normalizedComponents),
    ...review(input),
    usageScope: 'EDUCATIONAL_MACHINE_REFERENCE'
  });
}

export function buildMachineReferenceSnapshot(sources, machineReferences) {
  if (!Array.isArray(sources) || !Array.isArray(machineReferences)) {
    throw new TypeError('sources ve machineReferences dizileri zorunludur.');
  }
  const normalizedSources = sources.map(validateKnowledgeSource);
  const sourceIds = new Set(normalizedSources.map((source) => source.sourceId));
  if (sourceIds.size !== sources.length) throw new TypeError('Kaynak kimlikleri benzersiz olmalıdır.');

  const references = machineReferences.map(validateMachineReference);
  if (new Set(references.map((item) => item.machineRefId)).size !== references.length) {
    throw new TypeError('Makine referans kimlikleri benzersiz olmalıdır.');
  }
  for (const reference of references) {
    const allSourceIds = [
      ...reference.sourceIds,
      ...reference.components.flatMap((component) => component.sourceIds)
    ];
    for (const sourceId of allSourceIds) {
      if (!sourceIds.has(sourceId)) throw new TypeError(`Makine referans kaynağı bulunamadı: ${sourceId}`);
    }
  }

  return Object.freeze({
    schemaVersion: 1,
    usageScope: 'EDUCATIONAL_MACHINE_REFERENCE',
    sources: Object.freeze(normalizedSources),
    machineReferences: Object.freeze(references)
  });
}

export function searchMachineReferences(snapshot, query = '', includeUnverified = false) {
  object(snapshot, 'Makine referans anlık görüntüsü');
  if (snapshot.usageScope !== 'EDUCATIONAL_MACHINE_REFERENCE' ||
      !Array.isArray(snapshot.machineReferences)) {
    throw new TypeError('Geçerli eğitim amaçlı makine referansı gereklidir.');
  }
  if (typeof query !== 'string' || typeof includeUnverified !== 'boolean') {
    throw new TypeError('Arama metni ve taslak filtresi geçersiz.');
  }
  const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR');
  return snapshot.machineReferences
    .filter((item) => item.reviewStatus === 'REVIEWED' ||
      (includeUnverified && item.reviewStatus === 'UNVERIFIED'))
    .filter((item) => !normalizedQuery ||
      item.title.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
      item.overview.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
      item.components.some((component) =>
        component.title.toLocaleLowerCase('tr-TR').includes(normalizedQuery) ||
        component.educationalRole.toLocaleLowerCase('tr-TR').includes(normalizedQuery)
      ));
}
