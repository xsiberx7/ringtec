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
  assert.match(source, /val actual = digest\.digest\(\)/);
  assert.match(source, /pendingModelSha256 = actual/);
  assert.match(source, /trustGate\.verify\(staging, metadataTemp, MODEL_FILENAME\)/);
  assert.match(source, /MAX_MODEL_BYTES = 1_500_000_000L/);
  assert.match(source, /if \(!staging\.renameTo\(target\)\)/);
});

test('AI teacher imports a signed model without a manually entered hash', () => {
  assert.doesNotMatch(screen, /offline-model-sha256/);
  assert.match(screen, /offline-model-import/);
  assert.match(main, /AndroidOfflineModel/);
  assert.match(main, /bridge\.importModel\(\)/);
  assert.doesNotMatch(main, /modelHashInput/);
  assert.match(main, /burteks-ai-model-import/);
  assert.match(main, /burteks-ai-model-status/);
  assert.match(main, /offline-model-remove/);
});

test('model import and removal are mutually exclusive across confirmation and worker execution', () => {
  assert.match(source, /@Volatile private var modelImportInProgress = false/);
  assert.match(source, /@Volatile private var modelRemovalInProgress = false/);

  const removeStart = source.indexOf('fun removeModel()');
  const importStart = source.indexOf('fun importModel()');
  assert.notEqual(removeStart, -1);
  assert.notEqual(importStart, -1);
  const removeBody = source.slice(removeStart, importStart);
  const importBody = source.slice(importStart, source.indexOf('private fun notifyOfflineAiRuntime', importStart));

  assert.match(removeBody, /if \(modelImportInProgress \|\| modelRemovalInProgress\)/);
  assert.match(removeBody, /modelRemovalInProgress = true/);
  assert.match(removeBody, /\.setCancelable\(false\)/);
  assert.match(removeBody, /\.setNegativeButton\("Vazgeç"\) \{ _, _ ->\s*modelRemovalInProgress = false\s*\}/);
  assert.match(removeBody, /finally \{\s*deleteInstalledModel\(\)\s*\} finally \{\s*modelRemovalInProgress = false/);
  assert.match(importBody, /modelImportInProgress \|\| modelRemovalInProgress/);
  assert.match(importBody, /modelImportInProgress = true/);
});
