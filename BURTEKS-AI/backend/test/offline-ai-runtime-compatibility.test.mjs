import test from 'node:test';
import assert from 'node:assert/strict';
import { assessLiteRtLmBuildCompatibility } from '../../../src/core/offline-ai-runtime-compatibility.mjs';
import { createOfflineAiRuntime } from '../../../src/core/offline-ai-runtime.mjs';

const currentToolchain = {
  kotlinPluginVersion: '2.3.10',
  runtimeVersion: '0.18.1',
  requiredKotlinVersion: '2.3.0',
  gradleVersion: '8.9.0',
  requiredGradleVersion: '8.9.0',
  agpVersion: '8.7.3',
  minAgpVersion: '8.2.2',
  maxAgpVersion: '9.0.0',
  minSdk: 24
};

test('previous Kotlin 2.0.21 toolchain is blocked', () => {
  const result = assessLiteRtLmBuildCompatibility({ ...currentToolchain, kotlinPluginVersion: '2.0.21' });
  assert.equal(result.status, 'BLOCKED');
  assert.match(result.reasons.join(' '), /2\.3\.0/);
});

test('planned Kotlin 2.3.10, Gradle 8.9, AGP 8.7.3 toolchain is a build candidate', () => {
  const result = assessLiteRtLmBuildCompatibility(currentToolchain);
  assert.equal(result.status, 'BUILD_CANDIDATE');
  assert.match(result.reasons.join(' '), /fiziksel cihaz/);
});

test('Gradle below the AGP 8.7.3 minimum blocks the candidate', () => {
  const result = assessLiteRtLmBuildCompatibility({ ...currentToolchain, gradleVersion: '8.8.0' });
  assert.equal(result.status, 'BLOCKED');
  assert.match(result.reasons.join(' '), /Gradle 8\.8\.0/);
});

test('AGP outside the Kotlin plugin support range blocks the candidate', () => {
  const result = assessLiteRtLmBuildCompatibility({ ...currentToolchain, agpVersion: '9.1.0' });
  assert.equal(result.status, 'BLOCKED');
  assert.match(result.reasons.join(' '), /AGP 9\.1\.0/);
});

test('minSdk below 24 blocks LiteRT-LM', () => {
  const result = assessLiteRtLmBuildCompatibility({ ...currentToolchain, minSdk: 23 });
  assert.equal(result.status, 'BLOCKED');
});

test('missing or malformed toolchain data remains unknown', () => {
  assert.equal(assessLiteRtLmBuildCompatibility({}).status, 'UNKNOWN');
  assert.equal(assessLiteRtLmBuildCompatibility({ ...currentToolchain, gradleVersion: '8.x' }).status, 'UNKNOWN');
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

test('two-component Gradle versions are parsed as patch zero', () => {
  const result = assessLiteRtLmBuildCompatibility({ ...currentToolchain, gradleVersion: '8.9' });
  assert.equal(result.status, 'BUILD_CANDIDATE');
});
