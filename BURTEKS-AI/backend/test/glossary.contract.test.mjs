import test from 'node:test';
import assert from 'node:assert/strict';
import { TEXTILE_GLOSSARY } from '../../../src/app/glossary-catalog.js';
import { TEXTILE_GLOSSARY_SOURCES } from '../../../src/app/glossary-sources.js';
import {
  validateGlossaryCatalog,
  searchGlossary,
  sortGlossaryEntries
} from '../../../src/core/glossary.mjs';

test('textile glossary catalog has unique draft terms and clear review status', () => {
  assert.equal(TEXTILE_GLOSSARY.usageScope, 'EDUCATIONAL_GLOSSARY');
  assert.equal(TEXTILE_GLOSSARY.entries.length, 26);
  assert.equal(new Set(TEXTILE_GLOSSARY.entries.map((entry) => entry.termId)).size, 26);
  assert.ok(TEXTILE_GLOSSARY.entries.every((entry) => entry.reviewStatus === 'DRAFT'));
  assert.ok(TEXTILE_GLOSSARY.entries.every((entry) => entry.sourceIds.length > 0));
  const knownSources = new Set(TEXTILE_GLOSSARY_SOURCES.map((source) => source.sourceId));
  assert.ok(TEXTILE_GLOSSARY.entries.every((entry) => entry.sourceIds.every((id) => knownSources.has(id))));
});

test('glossary search hides drafts by default and supports Turkish term matching when requested', () => {
  assert.deepEqual(searchGlossary(TEXTILE_GLOSSARY), []);
  const drafts = searchGlossary(TEXTILE_GLOSSARY, '', true);
  assert.equal(drafts.length, 26);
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
  }, ['SRC-GLOSSARY-01']);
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
  assert.throws(() => validateGlossaryCatalog({
    entries: [{
      termId: 'TERM-REVIEWED-03',
      term: 'Unknown source',
      category: 'MATERIALS',
      definition: 'Definition with unknown source.',
      reviewStatus: 'REVIEWED',
      sourceIds: ['SRC-NOT-IN-CATALOG'],
      reviewedBy: 'Reviewer',
      reviewedAt: '2026-05-12'
    }]
  }, ['SRC-OTHER-01']));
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


test('glossary rejects colliding aliases and repeated or excessive source references', () => {
  assert.throws(() => validateGlossaryCatalog({ entries: [
    { termId: 'TERM-ALIAS-01', term: 'Cotton', aliases: ['Fiber'], category: 'MATERIALS', definition: 'First.', reviewStatus: 'DRAFT' },
    { termId: 'TERM-ALIAS-02', term: 'Fiber', category: 'MATERIALS', definition: 'Second.', reviewStatus: 'DRAFT' }
  ] }));
  assert.throws(() => validateGlossaryCatalog({ entries: [{
    termId: 'TERM-SOURCE-01', term: 'Source list', category: 'MATERIALS', definition: 'Term.', reviewStatus: 'DRAFT', sourceIds: ['SRC-01', 'SRC-01']
  }] }));
  assert.throws(() => validateGlossaryCatalog({ entries: [{
    termId: 'TERM-ALIAS-03', term: 'Too many aliases', aliases: Array.from({ length: 21 }, (_, index) => 'Alias ' + index), category: 'MATERIALS', definition: 'Term.', reviewStatus: 'DRAFT'
  }] }));
});


test('expanded textile glossary covers fabric structure, processes and testing terms', () => {
  const terms = new Set(TEXTILE_GLOSSARY.entries.map((entry) => entry.term));
  for (const term of ['Çözgü', 'Atkı', 'İlmek', 'Büküm', 'Boyama', 'Ağartma', 'Çekmezlik', 'Boncuklanma', 'Çekme mukavemeti']) {
    assert.ok(terms.has(term), 'Missing textile term: ' + term);
  }
});


test('glossary sorting uses Turkish alphabetical order without mutating input', () => {
  const entries = ['Örme', 'Çözgü', 'İplik', 'Atkı', 'Ağartma'].map((term) => ({ term }));
  const sorted = sortGlossaryEntries(entries);
  assert.deepEqual(sorted.map((entry) => entry.term), ['Ağartma', 'Atkı', 'Çözgü', 'İplik', 'Örme']);
  assert.deepEqual(entries.map((entry) => entry.term), ['Örme', 'Çözgü', 'İplik', 'Atkı', 'Ağartma']);
  assert.throws(() => sortGlossaryEntries('not an array'));
});


test('reviewed glossary terms reject impossible and malformed review dates', () => {
  const base = {
    termId: 'TERM-REVIEW-DATE', term: 'Date validation', category: 'MATERIALS',
    definition: 'Reviewed educational term.', reviewStatus: 'REVIEWED',
    sourceIds: ['SRC-DATE-01'], reviewedBy: 'Reviewer'
  };
  for (const reviewedAt of ['2026-02-30', '2026-13-01', '2026/01/01', 'not-a-date']) {
    assert.throws(() => validateGlossaryCatalog({ entries: [{ ...base, reviewedAt }] }), TypeError);
  }
});


test('glossary related-term links resolve to existing unique entries', () => {
  const ids = new Set(TEXTILE_GLOSSARY.entries.map((entry) => entry.termId));
  for (const entry of TEXTILE_GLOSSARY.entries) {
    assert.ok(new Set(entry.relatedTermIds).size === entry.relatedTermIds.length);
    for (const relatedId of entry.relatedTermIds) assert.ok(ids.has(relatedId));
  }
  assert.throws(() => validateGlossaryCatalog({ entries: [{
    termId: 'TERM-RELATED-01', term: 'Broken link', category: 'YARN', definition: 'Test.',
    reviewStatus: 'DRAFT', relatedTermIds: ['TERM-MISSING-01']
  }] }));
  assert.throws(() => validateGlossaryCatalog({ entries: [{
    termId: 'TERM-RELATED-02', term: 'Self link', category: 'YARN', definition: 'Test.',
    reviewStatus: 'DRAFT', relatedTermIds: ['TERM-RELATED-02']
  }] }));
});


test('glossary search matches English aliases and Turkish case-insensitive terms', () => {
  const englishAlias = searchGlossary(TEXTILE_GLOSSARY, 'DIMENSIONAL STABILITY', true);
  assert.equal(englishAlias.length, 1);
  assert.equal(englishAlias[0].term, 'Çekmezlik');
  const knit = searchGlossary(TEXTILE_GLOSSARY, 'ÖRME', true);
  assert.ok(knit.some((entry) => entry.term === 'Örme kumaş'));
});


test('technical glossary review protocol documents evidence and publication gates', async () => {
  const { readFile } = await import('node:fs/promises');
  const protocol = await readFile(new URL('../../../docs/TEKNIK_ICERIK_INCELEME.md', import.meta.url), 'utf8');
  assert.match(protocol, /REVIEWED durumuna geçiş koşulları/);
  assert.match(protocol, /kaynak kataloğunda bulunmalıdır/);
  assert.match(protocol, /DRAFT kalır/);
  assert.match(protocol, /operasyon talimatı/);
});


test('glossary source catalog rejects duplicate and malformed source IDs', () => {
  const draftCatalog = { entries: [{
    termId: 'TERM-SOURCE-CATALOG-01', term: 'Draft source test', category: 'MATERIALS',
    definition: 'Draft definition.', reviewStatus: 'DRAFT'
  }] };
  assert.throws(() => validateGlossaryCatalog(draftCatalog, ['SRC-01', 'SRC-01']));
  assert.throws(() => validateGlossaryCatalog(draftCatalog, ['invalid source id']));
});


test('glossary source catalogue contains unique validated HTTPS references', () => {
  assert.ok(TEXTILE_GLOSSARY_SOURCES.length >= 8);
  assert.equal(new Set(TEXTILE_GLOSSARY_SOURCES.map((source) => source.sourceId)).size, TEXTILE_GLOSSARY_SOURCES.length);
  for (const source of TEXTILE_GLOSSARY_SOURCES) {
    assert.ok(source.title.length > 0);
    assert.ok(source.publisher.length > 0);
    assert.equal(new URL(source.sourceUrl).protocol, 'https:');
    assert.equal(source.usageScope, 'EDUCATIONAL_REFERENCE');
  }
});

test('candidate glossary sources never promote draft terms to reviewed status', () => {
  for (const entry of TEXTILE_GLOSSARY.entries) {
    assert.equal(entry.reviewStatus, 'DRAFT');
    assert.ok(entry.sourceIds.length > 0);
    assert.equal(entry.reviewedBy, undefined);
    assert.equal(entry.reviewedAt, undefined);
  }
});


test('glossary search normalizes Turkish diacritics and prioritizes term matches', () => {
  const dokuma = searchGlossary(TEXTILE_GLOSSARY, 'dokuma', true);
  assert.equal(dokuma[0].term, 'Dokuma kumaş');
  const asciiKumas = searchGlossary(TEXTILE_GLOSSARY, 'kumas gramaji', true);
  assert.ok(asciiKumas.some((entry) => entry.term === 'Kumaş gramajı'));
  const multiToken = searchGlossary(TEXTILE_GLOSSARY, 'renk hasligi', true);
  assert.ok(multiToken.some((entry) => entry.term === 'Renk haslığı'));
  assert.deepEqual(searchGlossary(TEXTILE_GLOSSARY, 'bulunmayan terim', true), []);
});
