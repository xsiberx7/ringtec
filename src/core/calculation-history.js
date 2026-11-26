const STORAGE_KEY = "ringtex.calculation-history.v1";
const MAX_ENTRIES = 30;

function matchesFilter(entry, filter) {
  if (!filter) return true;
  if (typeof filter !== "string" || !filter) return false;
  return filter.endsWith("*")
    ? entry.calculationId.startsWith(filter.slice(0, -1))
    : entry.calculationId === filter;
}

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

export function readCalculationHistory(storage, filter = null) {
  if (!storage || typeof storage.getItem !== "function") return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const entries = JSON.parse(raw);
    if (!Array.isArray(entries)) return [];
    return entries.filter(entry => validEntry(entry) && matchesFilter(entry, filter)).slice(0, MAX_ENTRIES).map(entry => Object.freeze({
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

export function clearCalculationHistory(storage, filter = null) {
  if (!storage || typeof storage.removeItem !== "function") return false;
  try {
    if (!filter) {
      storage.removeItem(STORAGE_KEY);
      return true;
    }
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
