import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalKnowledgeStore } from '../../../src/app/local-knowledge-store.js';
import { createAcademyProgressStore } from '../../../src/core/academy-progress.mjs';
import { buildTechnicalTeacherContext } from '../../../src/core/technical-teacher.mjs';

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); }
  };
}

const source = {
  sourceId: 'SRC-LOCAL-01',
  title: 'Local textile reference',
  publisher: 'Example publisher',
  sourceType: 'TEXTBOOK'
};

const claim = {
  claimId: 'CLM-LOCAL-01',
  subjectType: 'MATERIAL',
  subjectId: 'COTTON',
  claimType: 'PROPERTY',
  statement: 'Example unverified educational draft.',
  sourceIds: ['SRC-LOCAL-01']
};

test('local knowledge store saves source-linked drafts without promoting them to reviewed', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  const snapshot = store.addClaim(claim);
  assert.equal(snapshot.sources.length, 1);
  assert.equal(snapshot.claims[0].reviewStatus, 'UNVERIFIED');
  assert.equal(store.search('cotton').length, 0);
  assert.equal(store.search('cotton', true).length, 1);
});

test('local knowledge store rejects missing source links and duplicate identifiers', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  assert.throws(() => store.addClaim({ ...claim, sourceIds: ['SRC-MISSING'] }));
  store.addSource(source);
  assert.throws(() => store.addSource(source));
  store.addClaim(claim);
  assert.throws(() => store.addClaim(claim));
});

test('local knowledge store reports corrupted local data', () => {
  const storage = memoryStorage();
  storage.setItem('burteks-ai.knowledge.drafts.v1', '{invalid');
  const store = createLocalKnowledgeStore(storage);
  assert.throws(() => store.load(), /veri biçimi geçersiz/);
});


test('technical teacher never treats locally saved unverified drafts as evidence', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  store.addClaim(claim);
  const context = buildTechnicalTeacherContext(store.load(), {
    query: 'cotton',
    asOf: '2026-11-22'
  });
  assert.equal(context.status, 'INSUFFICIENT_VERIFIED_EVIDENCE');
  assert.equal(context.evidence.length, 0);
});


test('local knowledge store keeps source-linked machine references as unverified educational drafts', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  const machine = {
    machineRefId: 'MACHINE-LOCAL-01',
    machineFamily: 'RING_SPINNING',
    title: 'Ring spinning overview',
    overview: 'Educational overview draft.',
    sourceIds: ['SRC-LOCAL-01'],
    components: [{
      componentId: 'COMPONENT-LOCAL-01',
      title: 'Drafting system',
      educationalRole: 'Component overview pending review.',
      sourceIds: ['SRC-LOCAL-01']
    }]
  };
  const snapshot = store.addMachineReference(machine);
  assert.equal(snapshot.machineReferences.length, 1);
  assert.equal(snapshot.machineReferences[0].reviewStatus, 'UNVERIFIED');
  assert.equal(store.searchMachineReferences('ring').length, 0);
  assert.equal(store.searchMachineReferences('ring', true).length, 1);
  assert.throws(() => store.addMachineReference({ ...machine, controlCommands: ['start'] }));
});


test('knowledge draft backup restores sources and downgrades imported review claims', () => {
  const first = createLocalKnowledgeStore(memoryStorage());
  first.addSource(source);
  first.addClaim(claim);
  first.addMachineReference({
    machineRefId: 'MACHINE-BACKUP-01',
    machineFamily: 'WEAVING',
    title: 'Weaving overview draft',
    overview: 'Educational machine reference.',
    sourceIds: ['SRC-LOCAL-01'],
    components: [{
      componentId: 'COMPONENT-BACKUP-01',
      title: 'Weft insertion system',
      educationalRole: 'Educational overview.',
      sourceIds: ['SRC-LOCAL-01']
    }]
  });

  const payload = JSON.parse(first.exportData());
  payload.claims[0].reviewStatus = 'REVIEWED';
  payload.claims[0].reviewedBy = 'Untrusted import';
  payload.claims[0].reviewedAt = '2026-01-01';

  const restored = createLocalKnowledgeStore(memoryStorage());
  const snapshot = restored.importData(JSON.stringify(payload), 'replace');
  assert.equal(snapshot.sources.length, 1);
  assert.equal(snapshot.claims[0].reviewStatus, 'UNVERIFIED');
  assert.equal(snapshot.claims[0].reviewedBy, undefined);
  assert.equal(snapshot.machineReferences[0].reviewStatus, 'UNVERIFIED');
});

test('knowledge draft backup rejects invalid formats and conflicting duplicate ids', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  assert.throws(() => store.importData('{"format":"wrong"}'));
  store.addSource(source);
  const conflicting = {
    format: 'BURTEKS_AI_EDUCATIONAL_DRAFTS',
    schemaVersion: 1,
    usageScope: 'EDUCATIONAL_REFERENCE',
    sources: [{ ...source, title: 'Different title' }],
    claims: [],
    machineReferences: []
  };
  assert.throws(() => store.importData(JSON.stringify(conflicting)));
  assert.throws(() => store.importData('x'.repeat(2_000_001)));
});


test('local knowledge store can clear all educational drafts on explicit request', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  store.addClaim(claim);
  const cleared = store.clear();
  assert.equal(cleared.sources.length, 0);
  assert.equal(cleared.claims.length, 0);
  assert.equal(cleared.machineReferences.length, 0);
});


test('failed local storage writes preserve the previously saved educational snapshot', () => {
  const values = new Map();
  let rejectWrites = false;
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (rejectWrites) throw new Error('storage quota exceeded');
      values.set(key, value);
    }
  };
  const store = createLocalKnowledgeStore(storage);
  store.addSource(source);
  const before = values.get('burteks-ai.knowledge.drafts.v1');
  rejectWrites = true;

  assert.throws(() => store.addClaim(claim), /storage quota exceeded/);
  assert.equal(values.get('burteks-ai.knowledge.drafts.v1'), before);
  assert.equal(store.load().claims.length, 0);
  assert.equal(store.load().sources.length, 1);
});

test('invalid replacement backup is rejected without clearing existing educational drafts', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  store.addClaim(claim);
  const before = store.exportData();
  const invalid = {
    format: 'BURTEKS_AI_EDUCATIONAL_DRAFTS',
    schemaVersion: 1,
    usageScope: 'EDUCATIONAL_REFERENCE',
    sources: [],
    claims: [null],
    machineReferences: []
  };

  assert.throws(() => store.importData(JSON.stringify(invalid), 'replace'));
  assert.equal(store.exportData(), before);
});


test('failed local clear preserves the existing educational snapshot', () => {
  const values = new Map();
  let rejectWrites = false;
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (rejectWrites) throw new Error('storage write unavailable');
      values.set(key, value);
    },
    removeItem(key) { values.delete(key); }
  };
  const store = createLocalKnowledgeStore(storage);
  store.addSource(source);
  store.addClaim(claim);
  const before = values.get('burteks-ai.knowledge.drafts.v1');
  rejectWrites = true;

  assert.throws(() => store.clear(), /storage write unavailable/);
  assert.equal(values.get('burteks-ai.knowledge.drafts.v1'), before);
  assert.equal(store.load().sources.length, 1);
  assert.equal(store.load().claims.length, 1);
});


test('storage read failures are surfaced instead of being treated as an empty draft store', () => {
  const storage = {
    getItem() { throw new Error('storage read unavailable'); },
    setItem() {}
  };
  const store = createLocalKnowledgeStore(storage);
  assert.throws(() => store.load(), /Yerel teknik bilgi taslakları depodan okunamadı/);
  assert.throws(() => store.addSource(source), /Yerel teknik bilgi taslakları depodan okunamadı/);
});


test('educational draft backup survives store recreation without promoting unverified claims', () => {
  const values = new Map();
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); }
  };
  const firstSession = createLocalKnowledgeStore(storage);
  firstSession.addSource(source);
  firstSession.addClaim(claim);
  const backup = firstSession.exportData();

  const afterRestart = createLocalKnowledgeStore(storage);
  assert.equal(afterRestart.exportData(), backup);
  assert.equal(afterRestart.search('cotton').length, 0);
  assert.equal(afterRestart.load().claims[0].reviewStatus, 'UNVERIFIED');
});

test('Academy progress backup cannot be imported as an educational draft backup', () => {
  const values = new Map();
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); },
    removeItem(key) { values.delete(key); }
  };
  const academy = createAcademyProgressStore(storage, ['LESSON-01']);
  academy.setCompleted('LESSON-01', true);
  const academyBackup = academy.exportBackup();

  const drafts = createLocalKnowledgeStore(memoryStorage());
  drafts.addSource(source);
  const before = drafts.exportData();
  assert.throws(() => drafts.importData(academyBackup, 'replace'), /eğitim taslak yedeği biçiminde değil/);
  assert.equal(drafts.exportData(), before);
});

test('educational draft backup cannot be imported as Academy progress backup', () => {
  const values = new Map();
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); },
    removeItem(key) { values.delete(key); }
  };
  const academy = createAcademyProgressStore(storage, ['LESSON-01']);
  academy.setCompleted('LESSON-01', true);
  const before = values.get('burteks-ai:academy-progress:v1');

  const drafts = createLocalKnowledgeStore(memoryStorage());
  drafts.addSource(source);
  const draftBackup = drafts.exportData();
  assert.throws(() => academy.importBackup(draftBackup), /Yedek biçimi veya sürümü desteklenmiyor/);
  assert.equal(values.get('burteks-ai:academy-progress:v1'), before);
  assert.deepEqual(academy.load().completedLessonIds, ['LESSON-01']);
});


test('legacy local draft snapshot without schemaVersion or machineReferences migrates to schema v1', () => {
  const key = 'burteks-ai.knowledge.drafts.v1';
  const values = new Map([[key, JSON.stringify({ sources: [source], claims: [claim] })]]);
  const storage = {
    getItem(name) { return values.has(name) ? values.get(name) : null; },
    setItem(name, value) { values.set(name, value); }
  };

  const migrated = createLocalKnowledgeStore(storage);
  const snapshot = migrated.load();
  assert.equal(snapshot.sources[0].sourceId, source.sourceId);
  assert.equal(snapshot.claims[0].claimId, claim.claimId);
  assert.deepEqual(snapshot.machineReferences, []);

  migrated.clear();
  const persisted = JSON.parse(values.get(key));
  assert.equal(persisted.schemaVersion, 1);
  assert.deepEqual(persisted.machineReferences, []);
});

test('unknown future local draft schema is rejected without replacing the stored snapshot', () => {
  const key = 'burteks-ai.knowledge.drafts.v1';
  const raw = JSON.stringify({
    schemaVersion: 99,
    sources: [source],
    claims: [claim],
    machineReferences: []
  });
  const values = new Map([[key, raw]]);
  const storage = {
    getItem(name) { return values.has(name) ? values.get(name) : null; },
    setItem(name, value) { values.set(name, value); }
  };
  const store = createLocalKnowledgeStore(storage);

  assert.throws(() => store.load(), /şema sürümü desteklenmiyor/);
  assert.throws(() => store.addSource({ ...source, sourceId: 'SRC-LOCAL-02' }), /şema sürümü desteklenmiyor/);
  assert.equal(values.get(key), raw);
});


test('legacy v0 educational draft backup imports and migrates to schema v1', () => {
  const values = new Map();
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); }
  };
  const store = createLocalKnowledgeStore(storage);
  const legacyBackup = {
    format: 'BURTEKS_AI_EDUCATIONAL_DRAFTS',
    usageScope: 'EDUCATIONAL_REFERENCE',
    sources: [source],
    claims: [claim]
  };

  const restored = store.importData(JSON.stringify(legacyBackup), 'replace');
  assert.equal(restored.claims[0].reviewStatus, 'UNVERIFIED');
  assert.deepEqual(restored.machineReferences, []);
  const persisted = JSON.parse(values.get('burteks-ai.knowledge.drafts.v1'));
  assert.equal(persisted.schemaVersion, 1);
  assert.deepEqual(persisted.machineReferences, []);

  const beforeFutureVersion = store.exportData();
  assert.throws(() => store.importData(JSON.stringify({
    ...legacyBackup,
    schemaVersion: 2,
    machineReferences: []
  }), 'replace'), /eğitim taslak yedeği biçiminde değil/);
  assert.equal(store.exportData(), beforeFutureVersion);
});


test('valid educational draft replacement import preserves the prior snapshot when storage write fails', () => {
  const values = new Map();
  let rejectWrites = false;
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (rejectWrites) throw new Error('storage quota exceeded');
      values.set(key, value);
    }
  };
  const store = createLocalKnowledgeStore(storage);
  store.addSource(source);
  store.addClaim(claim);
  const before = values.get('burteks-ai.knowledge.drafts.v1');
  const replacement = {
    format: 'BURTEKS_AI_EDUCATIONAL_DRAFTS',
    schemaVersion: 1,
    usageScope: 'EDUCATIONAL_REFERENCE',
    sources: [{ ...source, sourceId: 'SRC-REPLACEMENT-01' }],
    claims: [],
    machineReferences: []
  };
  rejectWrites = true;

  assert.throws(() => store.importData(JSON.stringify(replacement), 'replace'), /storage quota exceeded/);
  assert.equal(values.get('burteks-ai.knowledge.drafts.v1'), before);
  assert.equal(store.load().sources[0].sourceId, source.sourceId);
  assert.equal(store.load().claims[0].claimId, claim.claimId);
});

test('educational draft backup enforces the 2 MB limit using UTF-8 bytes', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  const before = store.exportData();
  const payload = {
    format: 'BURTEKS_AI_EDUCATIONAL_DRAFTS',
    schemaVersion: 1,
    usageScope: 'EDUCATIONAL_REFERENCE',
    sources: [],
    claims: [],
    machineReferences: [],
    note: '😀'.repeat(524_300)
  };
  const oversized = JSON.stringify(payload);
  assert.ok(oversized.length < 2_000_000);
  assert.ok(new TextEncoder().encode(oversized).byteLength > 2 * 1024 * 1024);
  assert.throws(() => store.importData(oversized, 'replace'), /2 MB sınırını/);
  assert.equal(store.exportData(), before);
});

test('educational draft import rejects duplicate source, claim, and machine IDs atomically', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  store.addClaim(claim);
  store.addMachineReference({
    machineRefId: 'MACHINE-DUPLICATE-01',
    machineFamily: 'WEAVING',
    title: 'Educational weaving reference',
    overview: 'A non-operational educational summary.',
    sourceIds: ['SRC-LOCAL-01'],
    components: [{
      componentId: 'COMPONENT-DUPLICATE-01',
      title: 'Weaving component',
      educationalRole: 'Conceptual component description.',
      sourceIds: ['SRC-LOCAL-01']
    }]
  });
  const before = store.exportData();
  const validPayload = JSON.parse(before);

  const duplicateCases = [
    { ...validPayload, sources: [validPayload.sources[0], validPayload.sources[0]] },
    { ...validPayload, claims: [validPayload.claims[0], validPayload.claims[0]] },
    {
      ...validPayload,
      machineReferences: [
        validPayload.machineReferences[0],
        validPayload.machineReferences[0]
      ]
    }
  ];

  for (const payload of duplicateCases) {
    for (const mode of ['merge', 'replace']) {
      assert.throws(
        () => store.importData(JSON.stringify(payload), mode),
        /Yedek içinde yinelenen kimlik/
      );
      assert.equal(store.exportData(), before);
    }
  }
});



test('educational draft imports reject dangling claim and machine source links atomically', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  store.addClaim(claim);
  store.addMachineReference({
    machineRefId: 'MACHINE-LINK-CHECK-01',
    machineFamily: 'WEAVING',
    title: 'Educational weaving reference',
    overview: 'A non-operational educational summary.',
    sourceIds: ['SRC-LOCAL-01'],
    components: [{
      componentId: 'COMPONENT-LINK-CHECK-01',
      title: 'Weaving component',
      educationalRole: 'Conceptual component description.',
      sourceIds: ['SRC-LOCAL-01']
    }]
  });
  const before = store.exportData();
  const valid = JSON.parse(before);

  const missingClaimSource = {
    ...valid,
    claims: [{ ...valid.claims[0], claimId: 'CLM-MISSING-SOURCE-01', sourceIds: ['SRC-MISSING-01'] }]
  };
  const missingMachineSource = {
    ...valid,
    machineReferences: [{
      ...valid.machineReferences[0],
      machineRefId: 'MACHINE-MISSING-SOURCE-01',
      sourceIds: ['SRC-MISSING-01']
    }]
  };
  const missingComponentSource = {
    ...valid,
    machineReferences: [{
      ...valid.machineReferences[0],
      machineRefId: 'MACHINE-MISSING-COMPONENT-SOURCE-01',
      components: [{
        ...valid.machineReferences[0].components[0],
        sourceIds: ['SRC-MISSING-01']
      }]
    }]
  };

  for (const payload of [missingClaimSource, missingMachineSource, missingComponentSource]) {
    for (const mode of ['merge', 'replace']) {
      assert.throws(
        () => store.importData(JSON.stringify(payload), mode),
        /kaynağı bulunamadı/
      );
      assert.equal(store.exportData(), before);
    }
  }
});

test('machine reference imports reject duplicate component IDs atomically', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  store.addMachineReference({
    machineRefId: 'MACHINE-COMPONENT-DUPLICATE-BASE',
    machineFamily: 'RING_SPINNING',
    title: 'Educational ring spinning reference',
    overview: 'A non-operational educational summary.',
    sourceIds: ['SRC-LOCAL-01'],
    components: [{
      componentId: 'COMPONENT-BASE-01',
      title: 'Drafting system',
      educationalRole: 'Conceptual component description.',
      sourceIds: ['SRC-LOCAL-01']
    }]
  });
  const before = store.exportData();
  const payload = JSON.parse(before);
  payload.machineReferences[0].machineRefId = 'MACHINE-COMPONENT-DUPLICATE-NEW';
  const component = payload.machineReferences[0].components[0];
  payload.machineReferences[0].components = [
    component,
    { ...component, title: 'Duplicate component description' }
  ];

  for (const mode of ['merge', 'replace']) {
    assert.throws(
      () => store.importData(JSON.stringify(payload), mode),
      /Bileşen kimlikleri benzersiz olmalıdır/
    );
    assert.equal(store.exportData(), before);
  }
});


test('educational draft imports never promote review metadata from an external backup', () => {
  const backup = {
    format: 'BURTEKS_AI_EDUCATIONAL_DRAFTS',
    schemaVersion: 1,
    usageScope: 'EDUCATIONAL_REFERENCE',
    sources: [source],
    claims: [{
      ...claim,
      reviewStatus: 'REVIEWED',
      reviewedBy: 'Untrusted backup author',
      reviewedAt: '2026-11-22'
    }],
    machineReferences: [{
      machineRefId: 'MACHINE-REVIEW-DOWNGRADE-01',
      machineFamily: 'WEAVING',
      title: 'Educational weaving reference',
      overview: 'A non-operational educational summary.',
      sourceIds: ['SRC-LOCAL-01'],
      reviewStatus: 'REVIEWED',
      reviewedBy: 'Untrusted backup author',
      reviewedAt: '2026-11-22',
      components: [{
        componentId: 'COMPONENT-REVIEW-DOWNGRADE-01',
        title: 'Weaving component',
        educationalRole: 'Conceptual component description.',
        sourceIds: ['SRC-LOCAL-01'],
        reviewStatus: 'REVIEWED',
        reviewedBy: 'Untrusted backup author',
        reviewedAt: '2026-11-22'
      }]
    }]
  };
  const store = createLocalKnowledgeStore(memoryStorage());
  const restored = store.importData(JSON.stringify(backup), 'replace');

  assert.equal(restored.claims[0].reviewStatus, 'UNVERIFIED');
  assert.equal(restored.claims[0].reviewedBy, undefined);
  assert.equal(restored.claims[0].reviewedAt, undefined);
  assert.equal(restored.machineReferences[0].reviewStatus, 'UNVERIFIED');
  assert.equal(restored.machineReferences[0].reviewedBy, undefined);
  assert.equal(restored.machineReferences[0].reviewedAt, undefined);
  assert.equal(restored.machineReferences[0].components[0].reviewStatus, undefined);
  assert.equal(restored.machineReferences[0].components[0].reviewedBy, undefined);
  assert.equal(restored.machineReferences[0].components[0].reviewedAt, undefined);
});


test('malformed local snapshot shapes are rejected without rewriting the original bytes', () => {
  const key = 'burteks-ai.knowledge.drafts.v1';
  const malformedSnapshots = [
    'null',
    '[]',
    '42',
    JSON.stringify({ schemaVersion: 1, sources: {}, claims: [], machineReferences: [] }),
    JSON.stringify({ schemaVersion: 1, sources: [], claims: {}, machineReferences: [] }),
    JSON.stringify({ schemaVersion: 1, sources: [], claims: [], machineReferences: {} }),
    JSON.stringify({ schemaVersion: 1, sources: [null], claims: [], machineReferences: [] }),
    JSON.stringify({ schemaVersion: 1, sources: [], claims: [null], machineReferences: [] }),
    JSON.stringify({ schemaVersion: 1, sources: [], claims: [], machineReferences: [null] })
  ];

  for (const raw of malformedSnapshots) {
    const values = new Map([[key, raw]]);
    const storage = {
      getItem(name) { return values.has(name) ? values.get(name) : null; },
      setItem(name, value) { values.set(name, value); }
    };
    const store = createLocalKnowledgeStore(storage);

    assert.throws(() => store.load());
    assert.equal(values.get(key), raw);
    assert.throws(() => store.exportData());
    assert.equal(values.get(key), raw);
  }
});

test('malformed educational backup collections and records are rejected atomically in both import modes', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  store.addClaim(claim);
  const before = store.exportData();
  const valid = {
    format: 'BURTEKS_AI_EDUCATIONAL_DRAFTS',
    schemaVersion: 1,
    usageScope: 'EDUCATIONAL_REFERENCE',
    sources: [source],
    claims: [claim],
    machineReferences: []
  };
  const malformed = [
    { ...valid, sources: {} },
    { ...valid, claims: {} },
    { ...valid, machineReferences: {} },
    { ...valid, sources: [null] },
    { ...valid, claims: [null] },
    { ...valid, machineReferences: [null] }
  ];

  for (const payload of malformed) {
    for (const mode of ['merge', 'replace']) {
      assert.throws(() => store.importData(JSON.stringify(payload), mode));
      assert.equal(store.exportData(), before);
    }
  }
});


test('technical draft restore and clear remain isolated from Academy progress across store recreation', () => {
  const values = new Map();
  const sharedStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, value); },
    removeItem(key) { values.delete(key); }
  };
  const academy = createAcademyProgressStore(sharedStorage, ['LESSON-01', 'LESSON-02']);
  academy.setCompleted('LESSON-02', true);

  const drafts = createLocalKnowledgeStore(sharedStorage);
  drafts.addSource(source);
  drafts.addClaim(claim);
  drafts.addMachineReference({
    machineRefId: 'MACHINE-ISOLATION-01',
    machineFamily: 'WEAVING',
    title: 'Educational weaving reference',
    overview: 'A non-operational educational overview.',
    sourceIds: ['SRC-LOCAL-01'],
    components: [{
      componentId: 'COMPONENT-ISOLATION-01',
      title: 'Loom frame',
      educationalRole: 'Explains the frame as an educational component.',
      sourceIds: ['SRC-LOCAL-01']
    }]
  });
  const backup = drafts.exportData();
  const academyBefore = values.get('burteks-ai:academy-progress:v1');

  const reopenedDrafts = createLocalKnowledgeStore(sharedStorage);
  const reopenedAcademy = createAcademyProgressStore(sharedStorage, ['LESSON-01', 'LESSON-02']);
  assert.equal(reopenedDrafts.exportData(), backup);
  assert.deepEqual(reopenedAcademy.load().completedLessonIds, ['LESSON-02']);

  reopenedDrafts.clear();
  assert.equal(values.get('burteks-ai:academy-progress:v1'), academyBefore);
  assert.deepEqual(reopenedAcademy.load().completedLessonIds, ['LESSON-02']);
  assert.equal(reopenedDrafts.load().machineReferences.length, 0);

  const restored = reopenedDrafts.importData(backup, 'replace');
  assert.equal(restored.sources.length, 1);
  assert.equal(restored.claims[0].reviewStatus, 'UNVERIFIED');
  assert.equal(restored.machineReferences.length, 1);
  assert.equal(restored.machineReferences[0].reviewStatus, 'UNVERIFIED');
  assert.deepEqual(reopenedAcademy.load().completedLessonIds, ['LESSON-02']);
});


test('legacy v0 local snapshot migrates to v1 on the first successful write without losing records', () => {
  const key = 'burteks-ai.knowledge.drafts.v1';
  const legacy = { sources: [source], claims: [claim] };
  const rawLegacy = JSON.stringify(legacy);
  const values = new Map([[key, rawLegacy]]);
  const storage = { getItem(name) { return values.has(name) ? values.get(name) : null; }, setItem(name, value) { values.set(name, value); } };
  const store = createLocalKnowledgeStore(storage);
  const loaded = store.load();
  assert.equal(loaded.sources.length, 1);
  assert.equal(loaded.claims.length, 1);
  assert.equal(loaded.machineReferences.length, 0);
  assert.equal(values.get(key), rawLegacy);
  store.addMachineReference({ machineRefId: 'MACHINE-V0-MIGRATION-01', machineFamily: 'WEAVING', title: 'Legacy migration educational reference', overview: 'A non-operational educational overview.', sourceIds: ['SRC-LOCAL-01'], components: [{ componentId: 'COMPONENT-V0-MIGRATION-01', title: 'Loom frame', educationalRole: 'Conceptual component description.', sourceIds: ['SRC-LOCAL-01'] }] });
  const persisted = JSON.parse(values.get(key));
  assert.equal(persisted.schemaVersion, 1);
  assert.deepEqual(persisted.sources, loaded.sources);
  assert.deepEqual(persisted.claims, loaded.claims);
  assert.equal(persisted.machineReferences.length, 1);
  assert.equal(persisted.claims[0].reviewStatus, 'UNVERIFIED');
  assert.equal(store.load().claims[0].claimId, 'CLM-LOCAL-01');
});

test('future local knowledge schema is rejected without migration or overwrite', () => {
  const key = 'burteks-ai.knowledge.drafts.v1';
  const raw = JSON.stringify({ schemaVersion: 99, sources: [], claims: [], machineReferences: [] });
  const values = new Map([[key, raw]]);
  const store = createLocalKnowledgeStore({ getItem(name) { return values.get(name) ?? null; }, setItem(name, value) { values.set(name, value); } });
  assert.throws(() => store.load(), /şema sürümü desteklenmiyor/);
  assert.throws(() => store.addSource(source), /şema sürümü desteklenmiyor/);
  assert.throws(() => store.exportData(), /şema sürümü desteklenmiyor/);
  assert.equal(values.get(key), raw);
});


test('first app installation seeds source-linked textile claims as unverified drafts only', () => {
  const storage = memoryStorage();
  const store = createLocalKnowledgeStore(storage, { seedDefaults: true });
  const snapshot = store.load();
  assert.equal(snapshot.sources.length, 10);
  assert.equal(snapshot.claims.length, 26);
  assert.ok(snapshot.claims.every((item) => item.reviewStatus === 'UNVERIFIED'));
  const rubbingStandard = snapshot.sources.find((item) => item.sourceId === 'SRC-ISO-105-X12');
  assert.ok(rubbingStandard);
  assert.match(rubbingStandard.scopeNote, /geri çekme önerisi/);
  assert.match(rubbingStandard.accessNote, /ücretli veya kurumsal erişim/);
  assert.equal(store.search().length, 0);
  assert.equal(store.search('', true).length, 26);
  assert.ok(JSON.parse(storage.getItem('burteks-ai.knowledge.drafts.v1')));
  const cleared = store.clear();
  assert.equal(cleared.claims.length, 0);
  assert.equal(store.load().claims.length, 0);
});

test('local reviewer can explicitly review and later revoke a source-linked claim', () => {
  const store = createLocalKnowledgeStore(memoryStorage());
  store.addSource(source);
  store.addClaim(claim);
  assert.throws(() => store.reviewClaim(claim.claimId, '', '2026-11-23'));
  assert.throws(() => store.reviewClaim(claim.claimId, 'Reviewer', 'not-a-date'));
  const reviewed = store.reviewClaim(claim.claimId, 'Textile reviewer', '2026-11-23');
  assert.equal(reviewed.claims[0].reviewStatus, 'REVIEWED');
  assert.equal(reviewed.claims[0].reviewedBy, 'Textile reviewer');
  assert.equal(store.search('cotton').length, 1);
  const revoked = store.revokeClaimReview(claim.claimId);
  assert.equal(revoked.claims[0].reviewStatus, 'UNVERIFIED');
  assert.equal(revoked.claims[0].reviewedBy, undefined);
  assert.equal(store.search('cotton').length, 0);
});



test('local knowledge quota failure reports a save error and preserves the previous snapshot', () => {
  const key = 'burteks-ai.knowledge.drafts.v1';
  const values = new Map();
  let rejectWrites = false;
  const storage = {
    getItem(name) { return values.get(name) ?? null; },
    setItem(name, value) {
      if (rejectWrites) throw new Error('storage quota exceeded');
      values.set(name, value);
    }
  };
  const store = createLocalKnowledgeStore(storage);
  store.addSource(source);
  const before = values.get(key);
  rejectWrites = true;

  assert.throws(() => store.addClaim(claim), /kaydedilemedi.*storage quota exceeded/);
  assert.equal(values.get(key), before);
  rejectWrites = false;
  assert.equal(createLocalKnowledgeStore(storage).load().claims.length, 0);
  assert.equal(createLocalKnowledgeStore(storage).load().sources.length, 1);
});

test('temporary local knowledge storage read failure is reported without writing or replacing saved drafts', () => {
  const key = 'burteks-ai.knowledge.drafts.v1';
  const saved = JSON.stringify({ schemaVersion: 1, sources: [], claims: [], machineReferences: [] });
  const values = new Map([[key, saved]]);
  let rejectReads = false;
  let writes = 0;
  const storage = {
    getItem(name) {
      if (rejectReads) throw new Error('storage temporarily unavailable');
      return values.has(name) ? values.get(name) : null;
    },
    setItem(name, value) {
      writes += 1;
      values.set(name, value);
    }
  };
  const store = createLocalKnowledgeStore(storage);
  assert.equal(store.load().claims.length, 0);
  const beforeFailureWrites = writes;
  rejectReads = true;

  assert.throws(() => store.load(), /depodan okunamadı/);
  assert.throws(() => store.exportData(), /depodan okunamadı/);
  assert.equal(writes, beforeFailureWrites);
  assert.equal(values.get(key), saved);

  rejectReads = false;
  assert.equal(createLocalKnowledgeStore(storage).load().claims.length, 0);
  assert.equal(values.get(key), saved);
});
