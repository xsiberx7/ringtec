const STORAGE_KEY = 'burteks-ai:academy-progress:v1';
const BACKUP_FORMAT = 'BURTEKS-AI-ACADEMY-PROGRESS';
const BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 64 * 1024;

function lessonId(value) {
  if (typeof value !== 'string' || !/^[A-Z0-9][A-Z0-9._-]{1,79}$/.test(value)) {
    throw new TypeError('Ders kimliği geçersiz.');
  }
  return value;
}

function emptyProgress() {
  return Object.freeze({ schemaVersion: 1, completedLessonIds: Object.freeze([]) });
}

export function validateAcademyProgress(input, knownLessonIds) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype && Object.getPrototypeOf(input) !== null)) {
    throw new TypeError('Öğrenme ilerlemesi düz bir nesne olmalıdır.');
  }
  if (input.schemaVersion !== 1 || !Array.isArray(input.completedLessonIds)) {
    throw new TypeError('Öğrenme ilerlemesi sürümü veya ders listesi geçersiz.');
  }
  if (!Array.isArray(knownLessonIds) || knownLessonIds.length > 2000) {
    throw new TypeError('Bilinen ders kimlikleri geçersiz.');
  }
  const known = new Set(knownLessonIds.map(lessonId));
  if (known.size !== knownLessonIds.length) {
    throw new TypeError('Bilinen ders kimlikleri benzersiz olmalıdır.');
  }
  const completed = input.completedLessonIds.map(lessonId);
  if (completed.length > known.size || new Set(completed).size !== completed.length) {
    throw new TypeError('Tamamlanan ders listesi yinelenen veya fazla kimlik içeriyor.');
  }
  if (completed.some((id) => !known.has(id))) {
    throw new TypeError('Ders katalogda bulunamadı.');
  }
  return Object.freeze({
    schemaVersion: 1,
    completedLessonIds: Object.freeze([...completed].sort())
  });
}

export function createAcademyProgressStore(storage, knownLessonIds) {
  if (!storage || typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function' || typeof storage.removeItem !== 'function') {
    throw new TypeError('Öğrenme ilerlemesi için uyumlu yerel depolama gereklidir.');
  }
  if (!Array.isArray(knownLessonIds)) {
    throw new TypeError('Ders kataloğu bir dizi olmalıdır.');
  }
  const known = [...new Set(knownLessonIds.map(lessonId))];
  if (known.length !== knownLessonIds.length) {
    throw new TypeError('Ders kataloğunda yinelenen kimlik bulunuyor.');
  }

  function load() {
    let raw;
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch {
      throw new Error('Öğrenme ilerlemesi yerel depodan okunamadı; mevcut veri korunuyor.');
    }
    if (raw === null) return emptyProgress();
    try {
      return validateAcademyProgress(JSON.parse(raw), known);
    } catch {
      throw new Error('Öğrenme ilerlemesi bozuk veya uyumsuz; mevcut veri korunuyor.');
    }
  }

  function setCompleted(id, completed) {
    const target = lessonId(id);
    if (!known.includes(target)) throw new TypeError('Ders katalogda bulunamadı.');
    if (typeof completed !== 'boolean') throw new TypeError('Tamamlanma durumu boolean olmalıdır.');
    const current = new Set(load().completedLessonIds);
    if (completed) current.add(target);
    else current.delete(target);
    const next = validateAcademyProgress({
      schemaVersion: 1,
      completedLessonIds: [...current]
    }, known);
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      throw new Error('Öğrenme ilerlemesi kaydedilemedi; önceki kayıt korunuyor. ' + (error?.message || 'Depolama erişimi başarısız.'));
    }
    return next;
  }

  function clear() {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch (error) {
      throw new Error('Öğrenme ilerlemesi temizlenemedi; önceki kayıt korunuyor. ' + (error?.message || 'Depolama erişimi başarısız.'));
    }
    return emptyProgress();
  }

  function exportBackup() {
    const backup = {
      format: BACKUP_FORMAT,
      formatVersion: BACKUP_VERSION,
      progress: load()
    };
    return JSON.stringify(backup, null, 2);
  }

  function importBackup(serialized) {
    if (typeof serialized !== 'string' || serialized.length === 0 ||
        new TextEncoder().encode(serialized).byteLength > MAX_BACKUP_BYTES) {
      throw new TypeError('Yedek dosyası boş, geçersiz veya 64 KB sınırını aşıyor.');
    }
    let parsed;
    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new TypeError('Yedek dosyası geçerli JSON değil.');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
        parsed.format !== BACKUP_FORMAT || parsed.formatVersion !== BACKUP_VERSION) {
      throw new TypeError('Yedek biçimi veya sürümü desteklenmiyor.');
    }
    const next = validateAcademyProgress(parsed.progress, known);
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      throw new Error('Öğrenme ilerlemesi kaydedilemedi; önceki kayıt korunuyor. ' + (error?.message || 'Depolama erişimi başarısız.'));
    }
    return next;
  }

  return Object.freeze({ load, setCompleted, clear, exportBackup, importBackup });
}
