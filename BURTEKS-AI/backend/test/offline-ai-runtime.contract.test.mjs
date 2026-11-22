import test from 'node:test';
import assert from 'node:assert/strict';
import { createOfflineAiRuntime, OFFLINE_AI_MODEL } from '../../../src/core/offline-ai-runtime.mjs';

test('runtime without native adapter clearly reports unavailable and refuses generation', async () => {
  const runtime = createOfflineAiRuntime();
  assert.equal(runtime.getState().state, 'UNAVAILABLE');
  await assert.rejects(runtime.ensureLoaded(), /adapter bağlı değil/);
  await assert.rejects(runtime.generate('hello'), /model yüklü değil/);
});

test('injected adapter verifies, loads, generates and unloads with state changes', async () => {
  const calls=[];
  const adapter={
    verifyArtifact: async model=>calls.push('verify:'+model.id),
    loadModel: async model=>calls.push('load:'+model.id),
    generate: async prompt=> 'answer:'+prompt,
    unloadModel: async()=>calls.push('unload')
  };
  const runtime=createOfflineAiRuntime(adapter);
  assert.equal(runtime.getState().state,'READY');
  await runtime.ensureLoaded();
  assert.equal(runtime.getState().state,'LOADED');
  assert.equal(await runtime.generate('textile'),'answer:textile');
  await runtime.unload();
  assert.equal(runtime.getState().state,'READY');
  assert.deepEqual(calls,['verify:'+OFFLINE_AI_MODEL.id,'load:'+OFFLINE_AI_MODEL.id,'unload']);
});

test('generation validates prompt and refuses use before loading', async () => {
  const runtime=createOfflineAiRuntime({loadModel:async()=>{},generate:async()=>''});
  await assert.rejects(runtime.generate('x'),/model yüklü değil/);
  await assert.rejects(runtime.ensureLoaded().then(()=>runtime.generate('')),/Prompt boş/);
});
