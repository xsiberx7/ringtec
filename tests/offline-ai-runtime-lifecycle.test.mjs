import test from 'node:test';
import assert from 'node:assert/strict';
import { createOfflineAiRuntime, OFFLINE_AI_STATES } from '../src/core/offline-ai-runtime.mjs';

function createAdapter(overrides = {}) {
  return {
    verifyArtifact: async () => true,
    loadModel: async () => {},
    generate: async prompt => `answer:${prompt}`,
    unloadModel: async () => {},
    ...overrides
  };
}

test('unload marks the runtime as unloading and blocks overlapping lifecycle operations', async () => {
  let finishUnload;
  const unloadGate = new Promise(resolve => { finishUnload = resolve; });
  const runtime = createOfflineAiRuntime(createAdapter({
    unloadModel: async () => unloadGate
  }));

  await runtime.ensureLoaded();
  const unloading = runtime.unload();

  assert.ok(OFFLINE_AI_STATES.includes('UNLOADING'));
  assert.equal(runtime.getState().state, 'UNLOADING');
  await assert.rejects(runtime.ensureLoaded(), /yaşam döngüsü işlemi devam ediyor/);
  await assert.rejects(runtime.unload(), /İşlem sürerken model kaldırılamaz/);
  await assert.rejects(runtime.generate('test'), /model yüklü değil/);

  finishUnload();
  await unloading;
  assert.equal(runtime.getState().state, 'READY');
});

test('failed unload blocks model reload until native cleanup succeeds', async () => {
  let failUnload = true;
  const runtime = createOfflineAiRuntime(createAdapter({
    unloadModel: async () => {
      if (failUnload) throw new Error('native unload failed');
    }
  }));

  await runtime.ensureLoaded();
  await assert.rejects(runtime.unload(), /native unload failed/);
  assert.equal(runtime.getState().state, 'ERROR');

  await assert.rejects(runtime.ensureLoaded(), /Önce başarısız model kaldırma işlemi yeniden denenmelidir/);
  assert.equal(runtime.getState().state, 'ERROR');

  failUnload = false;
  await runtime.unload();
  assert.equal(runtime.getState().state, 'READY');
  await runtime.ensureLoaded();
  assert.equal(runtime.getState().state, 'LOADED');
});
