import test from 'node:test';
import assert from 'node:assert/strict';
import { assessLiteRtLmBuildCompatibility } from '../../../src/core/offline-ai-runtime-compatibility.mjs';
import { createOfflineAiRuntime } from '../../../src/core/offline-ai-runtime.mjs';

test('current Kotlin 2.0.21 toolchain is blocked for LiteRT-LM Kotlin 2.3 minimum', () => {
  const result = assessLiteRtLmBuildCompatibility({ kotlinPluginVersion: '2.0.21', runtimeVersion: '0.18.0', requiredKotlinVersion: '2.3.0', minSdk: 24 });
  assert.equal(result.status, 'BLOCKED');
  assert.match(result.reasons.join(' '), /2\\.3\\.0/);
});

test('compatible Kotlin floor and Android minSdk produce only a build candidate', () => {
  const result = assessLiteRtLmBuildCompatibility({ kotlinPluginVersion: '2.3.10', runtimeVersion: '0.18.0', requiredKotlinVersion: '2.3.0', minSdk: 24 });
  assert.equal(result.status, 'BUILD_CANDIDATE');
  assert.match(result.reasons.join(' '), /Gradle\\/AGP/);
});

test('minSdk below 24 blocks LiteRT-LM', () => {
  const result = assessLiteRtLmBuildCompatibility({ kotlinPluginVersion: '2.3.10', runtimeVersion: '0.18.0', requiredKotlinVersion: '2.3.0', minSdk: 23 });
  assert.equal(result.status, 'BLOCKED');
});

test('missing or malformed version data remains unknown', () => {
  assert.equal(assessLiteRtLmBuildCompatibility({}).status, 'UNKNOWN');
  assert.equal(assessLiteRtLmBuildCompatibility({ kotlinPluginVersion: '2.x', runtimeVersion: '0.18.0', minSdk: 24 }).status, 'UNKNOWN');
});

test('blocked compatibility prevents an injected native adapter from loading or generating', async () => {
  let calls = 0;
  const adapter = { loadModel: async () => { calls += 1; }, generate: async () => { calls += 1; return 'must-not-run'; } };
  const runtime = createOfflineAiRuntime(adapter, { compatibility: { status: 'BLOCKED' } });
  assert.equal(runtime.getState().state, 'UNAVAILABLE');
  assert.equal(runtime.getState().nativeAvailable, false);
  await assert.rejects(runtime.ensureLoaded(), /uyumluluğu engellendi/);
  await assert.rejects(runtime.generate('test'), /uyumluluğu engellendi/);
  assert.equal(calls, 0);
});
