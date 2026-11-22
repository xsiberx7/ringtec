import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateKnowledgeSource,
  validateTechnicalClaim
} from '../../../src/core/technical-knowledge.mjs';

test('knowledge source is normalized and explicitly educational', () => {
  const source = validateKnowledgeSource({
    sourceId: 'ISO.001',
    title: 'Textile test method reference',
    publisher: 'Example Standards Body',
    sourceType: 'STANDARD',
    publishedAt: '2024-02-29',
    sourceUrl: 'https://example.org/reference'
  });
  assert.equal(source.usageScope, 'EDUCATIONAL_REFERENCE');
  assert.equal(source.sourceType, 'STANDARD');
  assert.equal(source.sourceUrl, 'https://example.org/reference');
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
