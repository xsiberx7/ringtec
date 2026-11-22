/** Preliminary offline-AI compatibility assessment. Core app remains ABI-agnostic. */
export function assessOfflineAiDevice(diagnostics) {
  if (!diagnostics || typeof diagnostics !== 'object') return { appAvailable: true, aiStatus: 'UNKNOWN', reasons: ['Cihaz bilgileri eksik.'] };
  const abi = String(diagnostics.abi || 'unknown').toLowerCase();
  const ram = Number(diagnostics.totalRamBytes || 0);
  const storage = Number(diagnostics.freeAppStorageBytes || 0);
  const lowMemory = Boolean(diagnostics.lowMemory);
  const arm64 = abi.includes('arm64-v8a');
  const reasons = [];
  if (!arm64) reasons.push('Bu işlemci mimarisi offline model için henüz doğrulanmadı; uygulamanın diğer modülleri etkilenmez.');
  if (ram < 6 * 1024 ** 3) reasons.push('RAM, ön değerlendirme için belirlenen 6 GB alt sınırının altında.');
  if (storage < 3 * 1024 ** 3) reasons.push('Uygulama depolamasında model hazırlığı için 3 GB boş alanın altında.');
  if (lowMemory) reasons.push('Android düşük bellek durumunu bildiriyor.');
  const candidate = arm64 && ram >= 6 * 1024 ** 3 && storage >= 3 * 1024 ** 3 && !lowMemory;
  return Object.freeze({
    appAvailable: true,
    aiStatus: candidate ? 'CANDIDATE' : 'NOT_CONFIRMED',
    architecture: abi,
    reasons: Object.freeze(reasons.length ? reasons : ['Ön koşullar karşılandı; gerçek model çalışabilirliği cihaz testine bağlıdır.']),
    note: 'Bu sınıflandırma ön değerlendirmedir; model/runtime uyumluluğu garantisi değildir.'
  });
}
