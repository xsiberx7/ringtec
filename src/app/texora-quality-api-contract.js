export const TEXORA_QUALITY_API_SCHEMA_VERSION = 1;

export const TEXORA_QUALITY_API_ERROR_CODES = Object.freeze({
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_REQUEST: 'INVALID_REQUEST',
  NOT_FOUND: 'NOT_FOUND',
  RATE_LIMITED: 'RATE_LIMITED',
  UNAVAILABLE: 'UNAVAILABLE',
  INTERNAL: 'INTERNAL'
});

const ERROR_CODE_SET = new Set(Object.values(TEXORA_QUALITY_API_ERROR_CODES));

export function createQualityApiError(code, message, requestId = null) {
  const safeCode = ERROR_CODE_SET.has(code) ? code : TEXORA_QUALITY_API_ERROR_CODES.INTERNAL;
  return {
    schema_version: TEXORA_QUALITY_API_SCHEMA_VERSION,
    ok: false,
    error: {
      code: safeCode,
      message: String(message || 'İstek tamamlanamadı.'),
      request_id: requestId == null ? null : String(requestId)
    }
  };
}

export function normalizeQualityApiEnvelope(payload, { expected = 'any' } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, kind: 'invalid', error: createQualityApiError('INTERNAL', 'Sunucudan geçersiz yanıt alındı.') };
  }
  if (payload.schema_version !== TEXORA_QUALITY_API_SCHEMA_VERSION) {
    return { ok: false, kind: 'version_mismatch', error: createQualityApiError('INTERNAL', 'API yanıt sürümü bu uygulamayla uyumlu değil.') };
  }
  if (payload.ok === false) {
    const error = payload.error && typeof payload.error === 'object'
      ? createQualityApiError(payload.error.code, payload.error.message, payload.error.request_id)
      : createQualityApiError('INTERNAL', 'İstek tamamlanamadı.');
    return { ok: false, kind: 'server_error', error };
  }
  if (payload.ok !== true) {
    return { ok: false, kind: 'invalid', error: createQualityApiError('INTERNAL', 'Yanıt başarı durumunu belirtmiyor.') };
  }
  if (expected === 'list' && (!payload.data || !Array.isArray(payload.data.items) || !payload.data.page)) {
    return { ok: false, kind: 'invalid', error: createQualityApiError('INTERNAL', 'Rapor listesi yanıtı eksik alan içeriyor.') };
  }
  if (expected === 'detail' && (!Object.hasOwn(payload, 'data') || (payload.data !== null && typeof payload.data !== 'object'))) {
    return { ok: false, kind: 'invalid', error: createQualityApiError('INTERNAL', 'Rapor detay yanıtı eksik alan içeriyor.') };
  }
  return { ok: true, kind: 'success', data: payload.data ?? null, meta: payload.meta ?? {} };
}

export function getQualityReportViewState({ loading = false, error = null, items = null, detail = undefined } = {}) {
  if (loading) return { state: 'loading', message: 'Kalite raporları yükleniyor.' };
  if (error) return { state: 'error', message: String(error.message || 'Kalite raporları yüklenemedi.') };
  if (Array.isArray(items)) {
    return items.length
      ? { state: 'ready', message: null }
      : { state: 'empty', message: 'Bu filtrelerle eşleşen kalite raporu bulunamadı.' };
  }
  if (detail === null) return { state: 'not_found', message: 'İstenen kalite raporu bulunamadı.' };
  if (detail !== undefined) return { state: 'ready', message: null };
  return { state: 'idle', message: 'Kalite raporlarını görüntülemek için isteği başlatın.' };
}
