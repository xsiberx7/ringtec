export function parseLocalizedNumber(value, label) {
  const text = String(value ?? "").trim().replace(",", ".");
  if (!text) throw new Error(label + " alanı zorunludur.");
  const number = Number(text);
  if (!Number.isFinite(number)) throw new Error(label + " geçerli bir sayı olmalıdır.");
  return number;
}
