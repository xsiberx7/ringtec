import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const [artifact, gradle, runtime, distribution] = await Promise.all([
  readFile(new URL('android/app/src/main/java/com/burteks/ai/PinnedOfflineModelArtifact.kt', root), 'utf8'),
  readFile(new URL('android/app/build.gradle.kts', root), 'utf8'),
  readFile(new URL('src/core/offline-ai-runtime.mjs', root), 'utf8'),
  readFile(new URL('docs/OFFLINE_AI_MODEL_DISTRIBUTION.md', root), 'utf8')
]);

test('offline model descriptor matches the Android-pinned Qwen3 INT4 artifact', () => {
  const filename = artifact.match(/const val FILE_NAME = "([^"]+)"/)?.[1];
  const byteCount = artifact.match(/const val BYTE_COUNT = ([\d_]+)L/)?.[1]?.replaceAll("_", "");
  const digest = artifact.match(/const val SHA256 = "([a-f0-9]{64})"/)?.[1];
  const revision = artifact.match(/const val VERSION = "([a-f0-9]{40})"/)?.[1];

  assert.equal(filename, 'Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm');
  assert.equal(byteCount, '977184032');
  assert.match(digest ?? '', /^[a-f0-9]{64}$/);
  assert.match(revision ?? '', /^[a-f0-9]{40}$/);
  assert.ok(runtime.includes("artifact: '" + filename + "'"));
  assert.ok(runtime.includes('bytes: 977_184_032'));
  assert.ok(artifact.includes('https://huggingface.co/litert-community/Qwen3-1.7B/resolve/' + revision + '/' + filename));
});

test('offline model provenance and runtime requirements remain explicit', () => {
  assert.ok(artifact.includes('.put("license", "Apache-2.0")'));
  assert.ok(distribution.includes('Apache-2.0'));
  assert.ok(distribution.includes('not represented as an upstream cryptographic signature'));
  assert.ok(distribution.includes('977,184,032'));
  assert.ok(gradle.includes('com.google.ai.edge.litertlm:litertlm-android:0.18.1'));
  assert.ok(distribution.includes('LiteRT-LM `0.18.1`'));
});
