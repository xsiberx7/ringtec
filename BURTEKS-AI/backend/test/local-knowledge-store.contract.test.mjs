import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalKnowledgeStore } from '../../../src/app/local-knowledge-store.js';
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
