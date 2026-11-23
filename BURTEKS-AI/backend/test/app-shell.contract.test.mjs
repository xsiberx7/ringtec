import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeRoute } from '../src/app/navigation.js';
import { renderScreen } from '../src/app/screens.js';

test('BURTEKS AI ONE brand and developer attribution are exposed consistently', async () => {
  const html = await readFile(new URL('../src/app/index.html', import.meta.url), 'utf8');
  const manifest = JSON.parse(await readFile(new URL('../src/app/manifest.webmanifest', import.meta.url), 'utf8'));
  const config = await readFile(new URL('../src/app/configuration.js', import.meta.url), 'utf8');
  const androidStrings = await readFile(new URL('../android/app/src/main/res/values/strings.xml', import.meta.url), 'utf8');
  const about = renderScreen('about');

  assert.match(html, /<title>BURTEKS AI ONE<\/title>/);
  assert.match(html, /BURTEKS AI ONE/);
  assert.match(html, /href="#about"/);
  assert.equal(manifest.name, 'BURTEKS AI ONE');
  assert.equal(manifest.short_name, 'BURTEKS ONE');
  assert.match(config, /name: 'BURTEKS AI ONE'/);
  assert.match(androidStrings, /<string name="app_name">BURTEKS AI ONE<\/string>/);
  assert.equal(normalizeRoute('#about'), 'about');
  assert.match(about, /Abdurrahman Çiftçi/);
  assert.match(about, /© 2026 Abdurrahman Çiftçi/);
  assert.match(about, /Üçüncü taraf markaları/);
  assert.match(about, /Canlı fabrika operasyonlarını/);
});


import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeRoute } from '../../../src/app/navigation.js';
import { renderScreen } from '../../../src/app/screens.js';

test('BURTEKS AI ONE brand and developer attribution are exposed consistently', async () => {
  const html = await readFile(new URL('../../../src/app/index.html', import.meta.url), 'utf8');
  const manifest = JSON.parse(await readFile(new URL('../../../src/app/manifest.webmanifest', import.meta.url), 'utf8'));
  const config = await readFile(new URL('../../../src/app/configuration.js', import.meta.url), 'utf8');
  const androidStrings = await readFile(new URL('../../../android/app/src/main/res/values/strings.xml', import.meta.url), 'utf8');
  const about = renderScreen('about');

  assert.match(html, /<title>BURTEKS AI ONE<\/title>/);
  assert.match(html, /BURTEKS AI ONE/);
  assert.match(html, /href="#about"/);
  assert.equal(manifest.name, 'BURTEKS AI ONE');
  assert.equal(manifest.short_name, 'BURTEKS ONE');
  assert.match(config, /name: 'BURTEKS AI ONE'/);
  assert.match(androidStrings, /<string name="app_name">BURTEKS AI ONE<\/string>/);
  assert.equal(normalizeRoute('#about'), 'about');
  assert.match(about, /Abdurrahman Çiftçi/);
  assert.match(about, /© 2026 Abdurrahman Çiftçi/);
  assert.match(about, /Üçüncü taraf markaları/);
  assert.match(about, /Canlı fabrika operasyonlarını/);
});
