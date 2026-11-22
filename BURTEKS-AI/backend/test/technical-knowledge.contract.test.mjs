import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateKnowledgeSource,
  validateTechnicalClaim,
  buildKnowledgeSnapshot,
  searchKnowledgeSnapshot
} from '../../../src/core/technical-knowledge.mjs';

test('knowledge source is normalized and explicitly educational', () => {
  const source = validateKnowledgeSource({
    sourceId: 'ISO.001',
    title: 'Textile test method reference',
    publisher: 'Example Standards Body',
    sourceType: 'STANDARD',
    publishedAt: '2024-02-29',
    sourceUrl: 'https://example.org/reference',
    scopeNote: 'Applies to woven fabric only.',
    accessNote: 'Full text may require a subscription.'
  });
  assert.equal(source.usageScope, 'EDUCATIONAL_REFERENCE');
  assert.equal(source.sourceType, 'STANDARD');
  assert.equal(source.sourceUrl, 'https://example.org/reference');
  assert.equal(source.scopeNote, 'Applies to woven fabric only.');
  assert.equal(source.accessNote, 'Full text may require a subscription.');
  assert.ok(Object.isFrozen(source));
});

test('knowledge source rejects invalid identifiers, dates and unsafe URL schemes', () => {
  const base = { sourceId: 'SRC-01', title: 'Reference', publisher: 'Publisher', sourceType: 'TEXTBOOK' };
  assert.throws(() => validateKnowledgeSource({ ...base, sourceId: 'bad id' }));
  assert.throws(() => validateKnowledgeSource({ ...base, publishedAt: '2024-02-30' }));
  assert.throws(() => validateKnowledgeSource({ ...base, sourceUrl: 'javascript:alert(1)' }));
});

test('technical claim defaults to unverified and educational scope', () => {
  const claim = validateTechnicalClaim({
    claimId: 'CLM-001',
    subjectType: 'MATERIAL',
    subjectId: 'COTTON',
    claimType: 'PROPERTY',
    statement: 'Example statement requiring source review.',
    sourceIds: ['SRC-01']
  });
  assert.equal(claim.reviewStatus, 'UNVERIFIED');
  assert.equal(claim.confidence, 'LOW');
  assert.equal(claim.usageScope, 'EDUCATIONAL_REFERENCE');
  assert.ok(Object.isFrozen(claim));
});

test('reviewed claim requires reviewer identity and review date', () => {
  const base = {
    claimId: 'CLM-002',
    subjectType: 'MACHINE_COMPONENT',
    subjectId: 'ROTOR',
    claimType: 'PARAMETER',
    statement: 'Illustrative technical reference value.',
    sourceIds: ['SRC-01'],
    reviewStatus: 'REVIEWED'
  };
  assert.throws(() => validateTechnicalClaim(base));
  const reviewed = validateTechnicalClaim({
    ...base,
    reviewedBy: 'Technical reviewer',
    reviewedAt: '2026-01-15',
    confidence: 'MEDIUM'
  });
  assert.equal(reviewed.reviewStatus, 'REVIEWED');
  assert.equal(reviewed.reviewedAt, '2026-01-15');
});

test('technical claims reject missing sources, duplicate references and inverted validity', () => {
  const base = {
    claimId: 'CLM-003',
    subjectType: 'TEXTILE_PROCESS',
    subjectId: 'RING_SPINNING',
    claimType: 'PROCESS_EXPLANATION',
    statement: 'Example educational explanation.'
  };
  assert.throws(() => validateTechnicalClaim({ ...base, sourceIds: [] }));
  assert.throws(() => validateTechnicalClaim({ ...base, sourceIds: ['SRC-01', 'SRC-01'] }));
  assert.throws(() => validateTechnicalClaim({
    ...base, sourceIds: ['SRC-01'], validFrom: '2025-01-01', validTo: '2024-01-01'
  }));
});


test('knowledge snapshot enforces source traceability and hides unreviewed claims by default', () => {
  const sources = [{
    sourceId: 'SRC-10',
    title: 'Textile fundamentals',
    publisher: 'Example publisher',
    sourceType: 'TEXTBOOK'
  }];
  const claims = [
    {
      claimId: 'CLM-10',
      subjectType: 'MATERIAL',
      subjectId: 'COTTON',
      claimType: 'PROPERTY',
      statement: 'Cotton educational reference statement.',
      sourceIds: ['SRC-10'],
      reviewStatus: 'REVIEWED',
      reviewedBy: 'Reviewer',
      reviewedAt: '2026-02-01',
      confidence: 'HIGH'
    },
    {
      claimId: 'CLM-11',
      subjectType: 'MATERIAL',
      subjectId: 'WOOL',
      claimType: 'PROPERTY',
      statement: 'Unreviewed wool reference.',
      sourceIds: ['SRC-10']
    },
    {
      claimId: 'CLM-12',
      subjectType: 'MATERIAL',
      subjectId: 'SILK',
      claimType: 'PROPERTY',
      statement: 'Rejected reference.',
      sourceIds: ['SRC-10'],
      reviewStatus: 'REJECTED'
    }
  ];
  const snapshot = buildKnowledgeSnapshot({ sources, claims });
  assert.equal(snapshot.usageScope, 'EDUCATIONAL_REFERENCE');
  assert.equal(searchKnowledgeSnapshot(snapshot).length, 1);
  assert.equal(searchKnowledgeSnapshot(snapshot)[0].claim.claimId, 'CLM-10');
  assert.equal(searchKnowledgeSnapshot(snapshot, { includeUnverified: true }).length, 2);
  assert.equal(searchKnowledgeSnapshot(snapshot, { query: 'cotton' }).length, 1);
});

test('knowledge snapshot rejects claims with missing source references and duplicate ids', () => {
  const source = {
    sourceId: 'SRC-20',
    title: 'Reference',
    publisher: 'Publisher',
    sourceType: 'RESEARCH'
  };
  const claim = {
    claimId: 'CLM-20',
    subjectType: 'TEST_METHOD',
    subjectId: 'GSM',
    claimType: 'DEFINITION',
    statement: 'Educational definition.',
    sourceIds: ['SRC-MISSING']
  };
  assert.throws(() => buildKnowledgeSnapshot({ sources: [source], claims: [claim] }));
  assert.throws(() => buildKnowledgeSnapshot({ sources: [source, source], claims: [] }));
  assert.throws(() => buildKnowledgeSnapshot({ sources: [source], claims: [claim, claim] }));
});
