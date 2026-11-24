import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLearningRelationshipCatalog } from '../../../src/core/learning-relationship-validation.mjs';
import { TEXTILE_LEARNING_RELATIONSHIPS } from '../../../src/app/textile-learning-relationships.js';
import { MACHINE_FAMILY_EDUCATION_INDEX } from '../../../src/app/machine-family-education-index.js';

test('learning map resolves all topic references', () => {
  assert.equal(validateLearningRelationshipCatalog(TEXTILE_LEARNING_RELATIONSHIPS, MACHINE_FAMILY_EDUCATION_INDEX), true);
});
test('learning map rejects unknown topics and self-links', () => {
  assert.throws(() => validateLearningRelationshipCatalog([{from:'X',to:'Y',label:'x'}], [{id:'Y'}]), /uç konusu/);
  assert.throws(() => validateLearningRelationshipCatalog([{from:'Y',to:'Y',label:'self'}], [{id:'Y'}]), /kendisine/);
});
test('learning map rejects repeated edges and missing labels', () => {
  const edge={from:'A',to:'B',label:'Link'};
  assert.throws(() => validateLearningRelationshipCatalog([edge,edge], [{id:'A'},{id:'B'}]), /Yinelenen/);
  assert.throws(() => validateLearningRelationshipCatalog([{from:'A',to:'B',label:' '}], [{id:'A'},{id:'B'}]), /açıklaması/);
});
