import { positiveNumber } from "./validators.js";

function conversionResult(value) {
  if (!Number.isFinite(value) || value <= 0) {
    throw Error("Dönüşüm sonucu sonlu ve pozitif bir sayı olmalıdır.");
  }
  return value;
}

export function toTex(value, unit) {
  const input = positiveNumber(value, "İplik numarası");
  switch (unit) {
    case "Nm": return conversionResult(1000 / input);
    case "Ne": return conversionResult(590.5 / input);
    case "Tex": return conversionResult(input);
    case "dTex": return conversionResult(input / 10);
    default: throw Error("Birim seçimi geçersiz.");
  }
}

export function fromTex(tex, unit) {
  const input = positiveNumber(tex, "Tex");
  switch (unit) {
    case "Nm": return conversionResult(1000 / input);
    case "Ne": return conversionResult(590.5 / input);
    case "Tex": return conversionResult(input);
    case "dTex": return conversionResult(input * 10);
    default: throw Error("Birim seçimi geçersiz.");
  }
}

export const countUnits = ["Nm", "Ne", "Tex", "dTex"];
