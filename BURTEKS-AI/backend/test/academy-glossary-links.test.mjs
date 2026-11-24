import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAcademyGlossaryLinks } from '../../../src/core/academy-glossary-links.mjs';
import { ACADEMY_COURSES } from '../../../src/app/academy-catalog.js';
import { TEXTILE_GLOSSARY } from '../../../src/app/glossary-catalog.js';

test('catalog academy glossary links resolve against known terms', () => {
  assert.equal(validateAcademyGlossaryLinks(ACADEMY_COURSES, TEXTILE_GLOSSARY), true);
});

test('validator rejects unknown linked glossary terms', () => {
  const course = { courseId:'C', modules:[{ lessons:[{ lessonId:'L', relatedTermIds:['GLOSSARY-NOT-FOUND'] }] }] };
  assert.throws(() => validateAcademyGlossaryLinks([course], TEXTILE_GLOSSARY), /GLOSSARY-NOT-FOUND/);
});

test('validator accepts courses with no glossary links', () => {
  assert.equal(validateAcademyGlossaryLinks([{ courseId:'C', modules:[{ lessons:[{ lessonId:'L' }] }] }], TEXTILE_GLOSSARY), true);
});
