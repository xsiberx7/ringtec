import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateMachineReference,
  buildMachineReferenceSnapshot,
  searchMachineReferences
} from '../../../src/core/machine-reference.mjs';

const source = {
  sourceId: 'SRC-MACHINE-01',
  title: 'Machine family reference',
  publisher: 'Example publisher',
  sourceType: 'TEXTBOOK'
};

function reference(overrides = {}) {
  return {
    machineRefId: 'MACHINE-REF-01',
    machineFamily: 'RING_SPINNING',
    title: 'Ring spinning machine overview',
    overview: 'Draft educational overview of the machine family.',
    sourceIds: ['SRC-MACHINE-01'],
    components: [{
      componentId: 'COMPONENT-01',
      title: 'Drafting system',
      educationalRole: 'Educational component description, pending source review.',
      sourceIds: ['SRC-MACHINE-01']
    }],
    ...overrides
  };
}

test('machine reference validates educational family and component summaries', () => {
  const result = validateMachineReference(reference());
  assert.equal(result.usageScope, 'EDUCATIONAL_MACHINE_REFERENCE');
  assert.equal(result.reviewStatus, 'UNVERIFIED');
  assert.equal(result.components.length, 1);
});

test('machine reference rejects operational controls, setpoints and telemetry', () => {
  assert.throws(() => validateMachineReference({
    ...reference(),
    controlCommands: ['start']
  }));
  assert.throws(() => validateMachineReference({
    ...reference(),
    components: [{
      ...reference().components[0],
      machineSetpoints: { speed: 100 }
    }]
  }));
  assert.throws(() => validateMachineReference({
    ...reference(),
    liveTelemetry: {}
  }));
});

test('machine reference snapshot enforces source traceability and hides drafts by default', () => {
  const snapshot = buildMachineReferenceSnapshot([source], [reference()]);
  assert.equal(searchMachineReferences(snapshot).length, 0);
  assert.equal(searchMachineReferences(snapshot, 'ring', true).length, 1);
  assert.throws(() => buildMachineReferenceSnapshot([], [reference()]));
});

test('reviewed machine references require reviewer identity and date', () => {
  assert.throws(() => validateMachineReference({
    ...reference(),
    reviewStatus: 'REVIEWED'
  }));
  const reviewed = validateMachineReference({
    ...reference(),
    reviewStatus: 'REVIEWED',
    reviewedBy: 'Technical reviewer',
    reviewedAt: '2026-06-15'
  });
  assert.equal(reviewed.reviewStatus, 'REVIEWED');
});


test('machine reference snapshot validates source metadata, not only source ids', () => {
  assert.throws(() => buildMachineReferenceSnapshot([{
    sourceId: 'SRC-MACHINE-02',
    title: '',
    publisher: 'Publisher',
    sourceType: 'TEXTBOOK'
  }], []));
});
