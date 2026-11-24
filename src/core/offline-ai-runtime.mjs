/** Offline AI runtime boundary. Native LiteRT-LM implementation is injected by Android. */
export const OFFLINE_AI_STATES = Object.freeze(['UNAVAILABLE','READY','LOADING','LOADED','GENERATING','UNLOADING','ERROR']);
export const OFFLINE_AI_MODEL = Object.freeze({
  id: 'qwen3-1.7b-litertlm-int4',
  artifact: 'Qwen3-1.7B_dynamic_wi4b32_afp32.litertlm',
  bytes: 977_184_032,
  contextTokens: 4096,
  runtime: 'LiteRT-LM'
});

export function createOfflineAiRuntime(nativeAdapter = null, { compatibility = null } = {}) {
  const compatibilityBlocked = compatibility?.status === 'BLOCKED';
  const missingVerifier = Boolean(nativeAdapter) && typeof nativeAdapter.verifyArtifact !== 'function';
  // A native adapter is not considered available unless it can authenticate the
  // installed model against an application-pinned publisher trust policy.
  const adapter = compatibilityBlocked || missingVerifier ? null : nativeAdapter;
  let state = adapter ? 'READY' : 'UNAVAILABLE';
  let busy = false;
  let unloadRecoveryRequired = false;
  const getState = () => Object.freeze({
    state,
    model: OFFLINE_AI_MODEL.id,
    nativeAvailable: Boolean(adapter),
    publisherVerificationRequired: true,
    compatibilityStatus: compatibility?.status ?? 'NOT_CHECKED',
    availabilityReason: compatibilityBlocked
      ? 'Android LiteRT-LM derleme uyumluluğu engellendi.'
      : missingVerifier
        ? 'Model yayıncı imza doğrulaması sağlayan native adapter bağlı değil.'
        : adapter ? null : 'Android LiteRT-LM native adapter bağlı değil.'
  });

  async function ensureLoaded() {
    if (compatibilityBlocked) throw new Error('LiteRT-LM derleme uyumluluğu engellendi; native adapter etkinleştirilemez.');
    if (!adapter) {
      if (missingVerifier) throw new Error('Model yayıncı imza doğrulaması olmadan model yüklenemez.');
      throw new Error('Android LiteRT-LM native adapter bağlı değil.');
    }
    if (unloadRecoveryRequired) throw new Error('Önce başarısız model kaldırma işlemi yeniden denenmelidir.');
    if (busy) throw new Error('Model yaşam döngüsü işlemi devam ediyor.');
    if (state === 'LOADED') return getState();
    busy = true;
    state = 'LOADING';
    try {
      const verified = await adapter.verifyArtifact(OFFLINE_AI_MODEL);
      if (verified !== true) throw new Error('Model yayıncı imza doğrulaması başarısız; inference kapalı.');
      await adapter.loadModel(OFFLINE_AI_MODEL);
      state = 'LOADED';
      return getState();
    } catch (error) {
      state = 'ERROR';
      throw error;
    } finally {
      busy = false;
    }
  }

  async function generate(prompt, options = {}) {
    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 8000) {
      throw new TypeError('Prompt boş olmamalı ve 8000 karakteri aşmamalıdır.');
    }
    if (compatibilityBlocked) throw new Error('LiteRT-LM derleme uyumluluğu engellendi; inference kapalı.');
    if (!adapter || state !== 'LOADED') throw new Error('Offline model yüklü değil.');
    if (busy) throw new Error('Model başka bir işlemde.');
    busy = true;
    state = 'GENERATING';
    try {
      const output = await adapter.generate(prompt, options);
      if (typeof output !== 'string') throw new Error('Native model geçerli metin çıktısı döndürmedi.');
      state = 'LOADED';
      return output;
    } catch (error) {
      state = 'ERROR';
      throw error;
    } finally {
      busy = false;
    }
  }

  async function unload() {
    if (!adapter) {
      state = 'UNAVAILABLE';
      return getState();
    }
    if (busy) throw new Error('İşlem sürerken model kaldırılamaz.');
    busy = true;
    state = 'UNLOADING';
    try {
      await adapter.unloadModel?.();
      unloadRecoveryRequired = false;
      state = 'READY';
      return getState();
    } catch (error) {
      unloadRecoveryRequired = true;
      state = 'ERROR';
      throw error;
    } finally {
      busy = false;
    }
  }

  return Object.freeze({ getState, ensureLoaded, generate, unload });
}
