const STORAGE_KEY = "ringtex.calculation-history.v1";
const MAX_ENTRIES = 30;

function validEntry(entry) {
  return Boolean(entry && typeof entry === "object"
    && typeof entry.calculationId === "string"
    && typeof entry.label === "string"
    && typeof entry.outputUnit === "string"
    && Number.isFinite(entry.value)
    && entry.inputs && typeof entry.inputs === "object"
    && !Array.isArray(entry.inputs)
    && typeof entry.timestamp === "string");
}

export function readCalculationHistory(storage) {
  if (!storage || typeof storage.getItem !== "function") return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) return [];
    return entries.filter(validEntry).slice(0, MAX_ENTRIES).map(entry => Object.freeze({
      ...entry,
      inputs: Object.freeze({ ...entry.inputs })
    }));
  } catch {
    return [];
  }
}

export function saveCalculationHistory(storage, entry) {
  if (!storage || typeof storage.setItem !== "function" || !validEntry(entry)) return false;
  try {
    const current = readCalculationHistory(storage);
    const next = [entry, ...current].slice(0, MAX_ENTRIES);
    storage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function clearCalculationHistory(storage) {
  if (!storage || typeof storage.removeItem !== "function") return false;
  try {
    storage.removeItem(STORAGE_KEY);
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
