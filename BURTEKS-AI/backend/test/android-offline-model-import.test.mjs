import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
const pinned = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/PinnedOfflineModelArtifact.kt', import.meta.url), 'utf8');
const screen = await readFile(new URL('../../../src/app/screens.js', import.meta.url), 'utf8');
const main = await readFile(new URL('../../../src/app/main.js', import.meta.url), 'utf8');

test('Android model import uses user-selected SAF document and private app storage', () => {
  assert.match(source, /Intent\.ACTION_OPEN_DOCUMENT/);
  assert.match(source, /File\(filesDir, "offline-models"\)/);
  assert.doesNotMatch(source, /Environment\.getExternalStorageDirectory/);
});

test('model import accepts only the release-pinned Qwen3 artifact before atomic installation', () => {
  assert.match(source, /MessageDigest\.getInstance\("SHA-256"\)/);
  assert.match(source, /finishPinnedModelImport\(tempFile, actual, total\)/);
  assert.match(source, /PinnedOfflineModelArtifact\.matchesDigest\(actualSha256, actualBytes\)/);
  assert.match(source, /OfflineAiModelTrustGate\.fromPinnedPublisherConfig\(\)[\s\S]*?verify\(staging, metadataFileTemp, PinnedOfflineModelArtifact\.FILE_NAME\)/);
  assert.match(source, /MAX_MODEL_BYTES = 1_500_000_000L/);
  assert.match(source, /if \(!staging\.renameTo\(target\)\)/);
  assert.match(pinned, /2eeffef7b51bc3e1225ea69fe7aa5f417397934b56a5b6c20cc068d6fd2c918b/);
  assert.match(pinned, /977_184_032L/);
  assert.match(pinned, /PINNED_ARTIFACT_SHA256/);
});

test('pinned model import clears pending signed-import state on every exit path', () => {
  const start = source.indexOf('private fun finishPinnedModelImport');
  const end = source.indexOf('private fun stageSelectedModel', start);
  assert.ok(start >= 0 && end > start);
  const importer = source.slice(start, end);
  assert.match(importer, /finally\s*\{[\s\S]*?pendingModelStaging = null[\s\S]*?pendingModelBytes = null[\s\S]*?pendingModelSha256 = null[\s\S]*?modelImportInProgress = false/);
});

test('runtime status does not mislabel a pinned SHA-256 check as a publisher signature', async () => {
  const activity = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/MainActivity.kt', import.meta.url), 'utf8');
  const engine = await readFile(new URL('../../../android/app/src/main/java/com/burteks/ai/OfflineAiEngine.kt', import.meta.url), 'utf8');
  assert.match(activity, /sabitlenmiş SHA-256 özeti ve dosya boyutu yeniden doğrulandı/);
  assert.doesNotMatch(activity, /notifyOfflineAiRuntime\("loaded", "Yayıncı imzası doğrulandı/);
  const engineDocumentation = engine.replace(/^\s*\*\s?/gm, '');
  assert.match(engineDocumentation, /release-pinned\s+SHA-256 artifact verification or a\s+separately/);
});

test('AI teacher imports the pinned model without a manually entered hash or external manifest', () => {
  assert.doesNotMatch(screen, /offline-model-sha256/);
  assert.match(screen, /offline-model-import/);
  assert.match(screen, /offline-model-source/);
  assert.match(main, /bridge\.openModelSource\(\)/);
  assert.match(source, /openModelSource\(\)/);
  assert.match(main, /AndroidOfflineModel/);
  assert.match(main, /bridge\.importModel\(\)/);
  assert.doesNotMatch(main, /modelHashInput/);
  assert.match(main, /burteks-ai-model-import/);
  assert.match(main, /burteks-ai-model-status/);
  assert.match(main, /offline-model-remove/);
  assert.match(main, /sabitlenmiş değerlerle karşılaştıracak/);
});
