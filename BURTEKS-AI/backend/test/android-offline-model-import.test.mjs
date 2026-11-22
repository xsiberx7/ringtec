import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
const screen = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');

test('Android model import uses user-selected SAF document and private app storage', () => {
  assert.match(source, /Intent\.ACTION_OPEN_DOCUMENT/);
  assert.match(source, /File\(filesDir, "offline-models"\)/);
  assert.doesNotMatch(source, /Environment\.getExternalStorageDirectory/);
});

test('model import verifies digest and enforces a maximum size before installation', () => {
  assert.match(source, /MessageDigest\.getInstance\("SHA-256"\)/);
  assert.match(source, /actual != expectedSha256/);
  assert.match(source, /MAX_MODEL_BYTES = 1_500_000_000L/);
  assert.match(source, /if \(!tempFile\.renameTo\(target\)\)/);
});

test('AI teacher exposes a hash field and connects the native import bridge', () => {
  assert.match(screen, /offline-model-sha256/);
  assert.match(screen, /offline-model-import/);
  assert.match(main, /AndroidOfflineModel/);
  assert.match(main, /burteks-ai-model-import/);
  assert.match(main, /burteks-ai-model-status/);
  assert.match(main, /offline-model-remove/);
});
