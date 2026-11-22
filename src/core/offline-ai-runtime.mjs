/** Offline AI runtime boundary. Native LiteRT-LM implementation is injected by Android. */
export const OFFLINE_AI_STATES = Object.freeze(['UNAVAILABLE','READY','LOADING','LOADED','GENERATING','ERROR']);
export const OFFLINE_AI_MODEL = Object.freeze({
  id: 'qwen3-1.7b-litertlm-int4',
  artifact: 'Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm',
  estimatedBytes: 932_000_000,
  contextTokens: 4096,
  runtime: 'LiteRT-LM'
});

export function createOfflineAiRuntime(nativeAdapter = null) {
  let state = nativeAdapter ? 'READY' : 'UNAVAILABLE';
  let busy = false;
  const getState = () => Object.freeze({ state, model: OFFLINE_AI_MODEL.id, nativeAvailable: Boolean(nativeAdapter) });
  async function ensureLoaded() {
    if (!nativeAdapter) throw new Error('Android LiteRT-LM native adapter bağlı değil.');
    if (busy) throw new Error('Model yaşam döngüsü işlemi devam ediyor.');
    if (state === 'LOADED') return getState();
    busy = true; state = 'LOADING';
    try {
      await nativeAdapter.verifyArtifact?.(OFFLINE_AI_MODEL);
      await nativeAdapter.loadModel(OFFLINE_AI_MODEL);
      state = 'LOADED'; return getState();
    } catch (error) { state = 'ERROR'; throw error; }
    finally { busy = false; }
  }
  async function generate(prompt, options = {}) {
    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 8000) throw new TypeError('Prompt boş olmamalı ve 8000 karakteri aşmamalıdır.');
    if (!nativeAdapter || state !== 'LOADED') throw new Error('Offline model yüklü değil.');
    if (busy) throw new Error('Model başka bir işlemde.');
    busy = true; state = 'GENERATING';
    try {
      const output = await nativeAdapter.generate(prompt, options);
      if (typeof output !== 'string') throw new Error('Native model geçerli metin çıktısı döndürmedi.');
      state = 'LOADED'; return output;
    } catch (error) { state = 'ERROR'; throw error; }
    finally { busy = false; }
  }
  async function unload() {
    if (!nativeAdapter) { state = 'UNAVAILABLE'; return getState(); }
    if (busy) throw new Error('İşlem sürerken model kaldırılamaz.');
    await nativeAdapter.unloadModel?.();
    state = 'READY'; return getState();
  }
  return Object.freeze({ getState, ensureLoaded, generate, unload });
}
