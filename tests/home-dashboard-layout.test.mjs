
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Stage 630 enables a responsive editorial home dashboard without changing other routes', async () => {
  const [main, styles] = await Promise.all([
    readFile(new URL('../src/app/main.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/app/styles.css', import.meta.url), 'utf8')
  ]);
  assert.match(main, /main\.classList\.toggle\('home-dashboard', route === 'home'\)/);
  assert.match(styles, /@media \(min-width:980px\)/);
  assert.match(styles, /#app-main\.home-dashboard/);
  assert.match(styles, /grid-template-columns:minmax\(0,1\.05fr\) minmax\(320px,\.95fr\)/);
  assert.match(styles, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(styles, /#app-main\.home-dashboard > \.assistant-chat-entry/);
  assert.match(styles, /#app-main\.home-dashboard > \.assistant-tool-shortcuts/);
});
