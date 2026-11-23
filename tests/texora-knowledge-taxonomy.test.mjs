import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('TEXORA knowledge taxonomy is stable, unique and educational-scope only', async () => {
  const taxonomy = JSON.parse(await readFile(new URL('../src/data/texora-knowledge-taxonomy.json', import.meta.url), 'utf8'));
  assert.equal(taxonomy.product, 'TEXORA AI');
  assert.equal(taxonomy.scope, 'EDUCATIONAL_REFERENCE');
  assert.ok(Array.isArray(taxonomy.domains) && taxonomy.domains.length >= 10);
  const ids = taxonomy.domains.map((domain) => domain.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const domain of taxonomy.domains) {
    assert.ok(domain.label);
    assert.ok(Array.isArray(domain.topics) && domain.topics.length > 0);
  }
  assert.ok(!ids.some((id) => /LIVE_INVENTORY|ORDERS|PRODUCTION_CONTROL|PERSONNEL/i.test(id)));
});
