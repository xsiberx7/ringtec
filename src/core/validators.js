// Shared input validation for RINGTEX ring-yarn and ring-machine calculations.
export function finiteNumber(value, field = "Değer") {
  if (typeof value === "string" && value.trim().length === 0) {
    throw new Error(field + " boş bırakılamaz.");
  }
  if (value === null || value === undefined) {
    throw new Error(field + " boş bırakılamaz.");
  }
  const n = typeof value === "number" ? value : Number(String(value).trim().replace(",", "."));
  if (!Number.isFinite(n)) throw new Error(field + " sayısal ve sonlu olmalıdır.");
  return n;
}
export function positiveNumber(value, field = "Değer") {
  const n = finiteNumber(value, field);
  if (n <= 0) throw new Error(field + " sıfırdan büyük olmalıdır.");
  return n;
}
export function boundedNumber(value, min, max, field = "Değer") {
  const n = finiteNumber(value, field);
  if (n < min || n > max) throw new Error(field + " " + min + " ile " + max + " arasında olmalıdır.");
  return n;
}
export function integerNumber(value, field = "Değer") {
  const n = finiteNumber(value, field);
  if (!Number.isInteger(n)) throw new Error(field + " tam sayı olmalıdır.");
  return n;
}
export function requiredText(value, field = "Alan") {
  if (typeof value !== "string" || value.trim().length === 0) throw new Error(field + " boş bırakılamaz.");
  return value.trim();
}
