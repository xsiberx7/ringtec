const STORAGE_KEY = "ringtex.calculation-history.v1";
const MAX_ENTRIES = 30;
const MAX_TEXT_LENGTH = 160;
const MAX_INPUT_DEPTH = 6;

function matchesFilter(entry, filter) {
  if (!filter) return true;
  if (typeof filter !== "string" || !filter) return false;
  return filter.endsWith("*")
    ? entry.calculationId.startsWith(filter.slice(0, -1))
    : entry.calculationId === filter;
}

function isSafeInput(value, depth = 0) {
  if (depth > MAX_INPUT_DEPTH) return false;
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length <= 100 && value.every(item => isSafeInput(item, depth + 1));
  if (typeof value !== "object" || Object.getPrototypeOf(value) !== Object.prototype) return false;
  return Object.keys(value).length <= 100
    && Object.entries(value).every(([key, item]) => key.length <= MAX_TEXT_LENGTH && isSafeInput(item, depth + 1));
}

function validEntry(entry) {
  return Boolean(entry && typeof entry === "object" && !Array.isArray(entry)
    && typeof entry.calculationId === "string" && entry.calculationId.trim().length > 0 && entry.calculationId.length <= MAX_TEXT_LENGTH
    && typeof entry.label === "string" && entry.label.trim().length > 0 && entry.label.length <= MAX_TEXT_LENGTH
    && typeof entry.outputUnit === "string" && entry.outputUnit.trim().length > 0 && entry.outputUnit.length <= 40
    && Number.isFinite(entry.value)
    && entry.inputs && typeof entry.inputs === "object" && !Array.isArray(entry.inputs)
    && isSafeInput(entry.inputs)
    && typeof entry.timestamp === "string" && Number.isFinite(Date.parse(entry.timestamp))
    && /^\d{4}-\d{2}-\d{2}T/.test(entry.timestamp));
}

function freezeDeep(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeDeep);
    Object.freeze(value);
  }
  return value;
}

function immutableEntry(entry) {
  return freezeDeep(JSON.parse(JSON.stringify(entry)));
}

export function readCalculationHistory(storage, filter = null) {
  if (!storage || typeof storage.getItem !== "function") return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) return [];
    return entries.filter(entry => validEntry(entry) && matchesFilter(entry, filter))
      .slice(0, MAX_ENTRIES).map(immutableEntry);
  } catch {
    return [];
  }
}

export function saveCalculationHistory(storage, entry) {
  if (!storage || typeof storage.setItem !== "function" || !validEntry(entry)) return false;
  try {
    const current = readCalculationHistory(storage);
    const next = [immutableEntry(entry), ...current].slice(0, MAX_ENTRIES);
    storage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function clearCalculationHistory(storage, filter = null) {
  if (!storage) return false;
  try {
    if (!filter) {
      if (typeof storage.removeItem !== "function") return false;
      storage.removeItem(STORAGE_KEY);
      return true;
    }
    if (typeof storage.setItem !== "function") return false;
    const remaining = readCalculationHistory(storage).filter(entry => !matchesFilter(entry, filter));
    storage.setItem(STORAGE_KEY, JSON.stringify(remaining));
    return true;
  } catch {
    return false;
  }
}

export function getCalculationHistoryStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function getCalculationHistoryStorageStatus(storage) {
  if (!storage || typeof storage.getItem !== "function"
    || typeof storage.setItem !== "function" || typeof storage.removeItem !== "function") {
    return Object.freeze({ available: false, message: "Bu cihazda yerel geçmiş depolaması kullanılamıyor." });
  }

  const probeKey = "ringtex.storage-health-check.v1";
  let previousValue = null;
  let previousValueRead = false;
  try {
    previousValue = storage.getItem(probeKey);
    previousValueRead = true;
    storage.setItem(probeKey, "ok");
    if (storage.getItem(probeKey) !== "ok") throw new Error("Storage write verification failed");

    if (previousValue === null) storage.removeItem(probeKey);
    else storage.setItem(probeKey, previousValue);

    return Object.freeze({ available: true, message: "" });
  } catch {
    if (previousValueRead) {
      try {
        if (previousValue === null) storage.removeItem(probeKey);
        else storage.setItem(probeKey, previousValue);
      } catch {
        // Preserve the original storage failure status if cleanup is also blocked.
      }
    }
    return Object.freeze({ available: false, message: "Yerel geçmişe yazılamıyor veya erişilemiyor. Cihaz depolama alanını ve uygulama izinlerini kontrol edin." });
  }
}
