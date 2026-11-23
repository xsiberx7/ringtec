import test from 'node:test';
import assert from 'node:assert/strict';
import { buildKnowledgeSnapshot } from '../../../src/core/technical-knowledge.mjs';
import { TEXTILE_GLOSSARY } from '../../../src/app/glossary-catalog.js';
import {
  buildTechnicalTeacherContext,
  buildGroundedTeacherRequest,
  validateGroundedTeacherAnswer,
  validateTeacherCitations
} from '../../../src/core/technical-teacher.mjs';

function snapshot() {
  return buildKnowledgeSnapshot({
    sources: [{
      sourceId: 'SRC-TEACH-01',
      title: 'Textile learning reference',
      publisher: 'Example publisher',
      sourceType: 'TEXTBOOK',
      scopeNote: 'Use only for educational reference.',
      accessNote: 'Full source may require subscription.'
    }],
    claims: [
      {
        claimId: 'CLM-TEACH-01',
        subjectType: 'MATERIAL',
        subjectId: 'COTTON',
        claimType: 'PROPERTY',
        statement: 'Example reviewed cotton reference.',
        sourceIds: ['SRC-TEACH-01'],
        reviewStatus: 'REVIEWED',
        reviewedBy: 'Reviewer',
        reviewedAt: '2026-01-01',
        validFrom: '2025-01-01',
        validTo: '2027-01-01',
        confidence: 'HIGH'
      },
      {
        claimId: 'CLM-TEACH-02',
        subjectType: 'MATERIAL',
        subjectId: 'WOOL',
        claimType: 'PROPERTY',
        statement: 'Expired educational reference.',
        sourceIds: ['SRC-TEACH-01'],
        reviewStatus: 'REVIEWED',
        reviewedBy: 'Reviewer',
        reviewedAt: '2026-01-01',
        validTo: '2024-12-31'
      },
      {
        claimId: 'CLM-TEACH-03',
        subjectType: 'MATERIAL',
        subjectId: 'SILK',
        claimType: 'PROPERTY',
        statement: 'Unreviewed statement not to be taught as fact.',
        sourceIds: ['SRC-TEACH-01']
      }
    ]
  });
}

test('technical teacher context uses only reviewed and currently valid evidence', () => {
  const context = buildTechnicalTeacherContext(snapshot(), {
    query: 'cotton',
    asOf: '2026-06-01'
  });
  assert.equal(context.status, 'GROUNDED_EVIDENCE_AVAILABLE');
  assert.equal(context.evidence.length, 1);
  assert.equal(context.evidence[0].claimId, 'CLM-TEACH-01');
  assert.equal(context.evidence[0].sources[0].sourceId, 'SRC-TEACH-01');
  assert.equal(context.evidence[0].sources[0].scopeNote, 'Use only for educational reference.');
  assert.equal(context.evidence[0].sources[0].accessNote, 'Full source may require subscription.');
  assert.equal(context.usageScope, 'EDUCATIONAL_TEACHING_CONTEXT');
});

test('technical teacher reports insufficient evidence instead of inventing an answer', () => {
  const context = buildTechnicalTeacherContext(snapshot(), {
    query: 'unavailable topic',
    asOf: '2026-06-01'
  });
  assert.equal(context.status, 'INSUFFICIENT_VERIFIED_EVIDENCE');
  assert.equal(context.evidence.length, 0);
  assert.ok(context.responseRules.some((rule) => rule.includes('bilgi uydurma')));
});

test('technical teacher citation validator rejects unsupported references', () => {
  const context = buildTechnicalTeacherContext(snapshot(), {
    query: 'cotton',
    asOf: '2026-06-01'
  });
  const valid = validateTeacherCitations(context, ['CLM-TEACH-01', 'SRC-TEACH-01']);
  assert.equal(valid.valid, true);
  assert.throws(() => validateTeacherCitations(context, ['SRC-UNKNOWN']));
  assert.throws(() => validateTeacherCitations(context, ['CLM-TEACH-01', 'CLM-TEACH-01']));
});


test('draft textile glossary entries are not eligible as technical teacher evidence', () => {
  const emptyVerifiedKnowledge = buildKnowledgeSnapshot({ sources: [], claims: [] });
  const context = buildTechnicalTeacherContext(emptyVerifiedKnowledge, {
    query: 'iplik',
    asOf: '2026-06-01'
  });
  assert.ok(TEXTILE_GLOSSARY.entries.some((entry) => entry.term === 'İplik' && entry.reviewStatus === 'DRAFT'));
  assert.equal(context.status, 'INSUFFICIENT_VERIFIED_EVIDENCE');
  assert.deepEqual(context.evidence, []);
});


test('grounded teacher request contains only reviewed evidence and explicit citation policy', () => {
  const context = buildTechnicalTeacherContext(snapshot(), { query: 'cotton', asOf: '2026-06-01' });
  const request = buildGroundedTeacherRequest(context);
  assert.equal(request.mode, 'GROUNDED_GENERATION');
  assert.equal(request.evidence.length, 1);
  assert.equal(request.evidence[0].claimId, 'CLM-TEACH-01');
  assert.equal(request.evidence[0].sources[0].scopeNote, 'Use only for educational reference.');
  assert.equal(request.evidence[0].sources[0].accessNote, 'Full source may require subscription.');
  assert.deepEqual([...request.citationPolicy.allowedIds].sort(), ['CLM-TEACH-01', 'SRC-TEACH-01']);
  assert.equal(request.citationPolicy.required, true);
  assert.equal(request.citationPolicy.unsupportedClaims, 'DO_NOT_INVENT');
  assert.equal(request.usageScope, 'GROUNDED_TEACHER_REQUEST');
});

test('grounded teacher request blocks generation when verified evidence is insufficient', () => {
  const context = buildTechnicalTeacherContext(snapshot(), { query: 'unavailable topic', asOf: '2026-06-01' });
  const request = buildGroundedTeacherRequest(context);
  assert.equal(request.mode, 'NO_GENERATION');
  assert.equal(request.evidence.length, 0);
  assert.equal(request.reason, 'INSUFFICIENT_VERIFIED_EVIDENCE');
  assert.ok(request.userMessage.includes('yanıt üretilmedi'));
});


test('grounded teacher answer requires citations supported by the supplied evidence', () => {
  const context = buildTechnicalTeacherContext(snapshot(), { query: 'cotton', asOf: '2026-06-01' });
  const result = validateGroundedTeacherAnswer(context, {
    answer: 'Bu açıklama yalnızca incelenmiş kanıtla desteklenir.',
    citationIds: ['CLM-TEACH-01', 'SRC-TEACH-01']
  });
  assert.equal(result.usageScope, 'VALIDATED_GROUNDED_TEACHER_ANSWER');
  assert.equal(result.citations.length, 2);
  assert.throws(() => validateGroundedTeacherAnswer(context, { answer: 'Atıfsız yanıt', citationIds: [] }));
  assert.throws(() => validateGroundedTeacherAnswer(context, { answer: 'Bilinmeyen kaynak', citationIds: ['SRC-UNKNOWN'] }));
  assert.throws(() => validateGroundedTeacherAnswer(context, {
    answer: 'Yalnızca iddia ID atıfı kaynak atıfı yerine geçmez.',
    citationIds: ['CLM-TEACH-01']
  }));
  const oversizedCitationContext = Object.freeze({ ...context, evidence: Object.freeze([
    Object.freeze({ ...context.evidence[0], sources: Object.freeze(Array.from({ length: 129 }, (_, i) => Object.freeze({ sourceId: `SRC-LIMIT-${i}` }))) })
  ]) });
  assert.throws(() => validateGroundedTeacherAnswer(oversizedCitationContext, {
    answer: 'Limit sınırını aşan yanıt.', citationIds: Array.from({ length: 129 }, (_, i) => `SRC-LIMIT-${i}`)
  }), /128/);
  assert.throws(() => validateGroundedTeacherAnswer(context, { answer: 'x'.repeat(8001), citationIds: ['CLM-TEACH-01'] }));
});

test('grounded teacher answer is rejected when the evidence context is empty', () => {
  const context = buildTechnicalTeacherContext(snapshot(), { query: 'unavailable topic', asOf: '2026-06-01' });
  assert.throws(() => validateGroundedTeacherAnswer(context, {
    answer: 'Tahmin içeren yanıt.', citationIds: ['CLM-TEACH-01']
  }));
});
