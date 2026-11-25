// Shared input validation for RINGTEX ring-yarn and ring-machine calculations.
const DECIMAL_INPUT = /^[+-]?(?:\\d+(?:[.,]\\d*)?|[.,]\\d+)(?:[eE][+-]?\\d+)?$/;
export function finiteNumber(value, field = "Değer") {
  if (typeof value === "string") {
    const text = value.trim();
    if (!text) throw new Error(field + " boş bırakılamaz.");
    if (!DECIMAL_INPUT.test(text)) throw new Error(field + " geçerli bir sayı biçiminde olmalıdır.");
    value = Number(text.replace(",", "."));
  } else if (value === null || value === undefined) {
    throw new Error(field + " boş bırakılamaz.");
  } else if (typeof value !== "number") {
    throw new Error(field + " sayısal ve sonlu olmalıdır.");
  }
  if (!Number.isFinite(value)) throw new Error(field + " sayısal ve sonlu olmalıdır.");
  return value;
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
