import test from 'node:test';
import assert from 'node:assert/strict';
import { TEXTILE_GLOSSARY } from '../../../src/app/glossary-catalog.js';
import {
  validateGlossaryCatalog,
  searchGlossary
} from '../../../src/core/glossary.mjs';

test('textile glossary catalog has unique draft terms and clear review status', () => {
  assert.equal(TEXTILE_GLOSSARY.usageScope, 'EDUCATIONAL_GLOSSARY');
  assert.equal(TEXTILE_GLOSSARY.entries.length, 13);
  assert.equal(new Set(TEXTILE_GLOSSARY.entries.map((entry) => entry.termId)).size, 13);
  assert.ok(TEXTILE_GLOSSARY.entries.every((entry) => entry.reviewStatus === 'DRAFT'));
  assert.ok(TEXTILE_GLOSSARY.entries.every((entry) => entry.sourceIds.length === 0));
});

test('glossary search hides drafts by default and supports Turkish term matching when requested', () => {
  assert.deepEqual(searchGlossary(TEXTILE_GLOSSARY), []);
  const drafts = searchGlossary(TEXTILE_GLOSSARY, '', true);
  assert.equal(drafts.length, 13);
  const gramaj = searchGlossary(TEXTILE_GLOSSARY, 'gramaj', true);
  assert.equal(gramaj.length, 1);
  assert.equal(gramaj[0].termId, 'GLOSSARY-GSM');
  assert.equal(searchGlossary(TEXTILE_GLOSSARY, 'dokuma', true)[0].termId, 'GLOSSARY-WOVEN');
});

test('reviewed glossary terms require reviewer, date and source metadata', () => {
  const reviewed = validateGlossaryCatalog({
    entries: [{
      termId: 'TERM-REVIEWED-01',
      term: 'Reviewed term',
      category: 'MATERIALS',
      definition: 'A reviewed educational definition.',
      reviewStatus: 'REVIEWED',
      sourceIds: ['SRC-GLOSSARY-01'],
      reviewedBy: 'Technical reviewer',
      reviewedAt: '2026-05-12'
    }]
  });
  assert.equal(searchGlossary(reviewed).length, 1);
  assert.throws(() => validateGlossaryCatalog({
    entries: [{
      termId: 'TERM-REVIEWED-02',
      term: 'Missing source',
      category: 'MATERIALS',
      definition: 'Definition without source.',
      reviewStatus: 'REVIEWED',
      sourceIds: [],
      reviewedBy: 'Reviewer',
      reviewedAt: '2026-05-12'
    }]
  }));
});

test('glossary rejects duplicate terms, unsupported categories and malformed search requests', () => {
  const duplicate = {
    entries: [
      { termId: 'TERM-ONE', term: 'Same', category: 'YARN', definition: 'First.', reviewStatus: 'DRAFT' },
      { termId: 'TERM-TWO', term: 'same', category: 'YARN', definition: 'Second.', reviewStatus: 'DRAFT' }
    ]
  };
  assert.throws(() => validateGlossaryCatalog(duplicate));
  assert.throws(() => validateGlossaryCatalog({
    entries: [{ termId: 'TERM-THREE', term: 'Invalid', category: 'UNKNOWN', definition: 'Text.', reviewStatus: 'DRAFT' }]
  }));
  assert.throws(() => searchGlossary(TEXTILE_GLOSSARY, 'x'.repeat(121), true));
});
