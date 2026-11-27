// Rieter K 46 installed spindle-count configuration.
// Rieter LINK 69/2016 describes the updated K 46 as available with up to 1,824 spindles.
// Gauge-specific limits and machine-length constants are intentionally not inferred here.
export const RIETER_K46_MAX_SPINDLES = 1824;
export const RIETER_K46_DEFAULT_SPINDLE_COUNT = 1824;

export function validateRieterK46SpindleCount(value) {
  const count = Number(value);
  if (!Number.isSafeInteger(count) || count < 1 || count > RIETER_K46_MAX_SPINDLES) {
    throw new Error("K 46 iğ sayısı 1–1.824 arasında tam sayı olmalıdır.");
  }
  return count;
}
