// Operator-supplied Rieter panel snapshot, transcribed from the user's photo.
// This is an observed machine reference, not a verified model specification,
// factory setting, rated limit, or recommended operating recipe.
const freeze = value => {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};

export const RIETER_FIELD_REFERENCE_01 = freeze({
  id: "rieter-field-reference-01",
  manufacturer: "Rieter",
  label: "Saha makinesi referansı 01",
  sourceType: "user-supplied-machine-panel-photo",
  sourceDescription: "32.1 Eğirme oluşumu teknolojik ekranının fotoğraftan okunmuş değerleri",
  model: null,
  modelStatus: "Makine modeli fotoğrafta görünmüyor; doğrulanmadı.",
  capturedAt: "2026-11-28",
  values: [
    { key: "maximumSpindleRpm", label: "Maksimum iğ devri", value: 20000, unit: "dev/dak", precision: 0 },
    { key: "averageSpindleRpm", label: "Ortalama iğ devri", value: 19542, unit: "dev/dak", precision: 0 },
    { key: "rearWindingRpm", label: "Arka sarım devri", value: 7344, unit: "dev/dak", precision: 0 },
    { key: "twistTpm", label: "Büküm", value: 1280, unit: "1/m", precision: 0 },
    { key: "twistCoefficientAlphaM", label: "Büküm katsayısı", value: 126, unit: "alfa-m", precision: 0 },
    { key: "totalDraft", label: "Toplam çekim", value: 64.4, unit: "kat", precision: 2 },
    { key: "spindleRotationDirection", label: "İğ dönüş yönü", value: "Z", unit: "", precision: null },
    { key: "theoreticalTravelerWeight", label: "Kopça ağırlığı teorik", value: 20.0, unit: "ISO", precision: 1 },
    { key: "maximumTravelerSpeed", label: "Kopça hızı maks.", value: 37.6, unit: "m/s", precision: 1 }
  ],
  limitations: [
    "Makine modeli, üretim yılı, iğ sayısı, bilezik çapı ve kurulu donanım bu fotoğraftan doğrulanamıyor.",
    "Değerler yalnızca bu fotoğraftaki ekranın transkripsiyonudur; genel Rieter teknik limiti veya fabrika ayarı değildir.",
    "Kopça ISO sınıfının tam tanımı ve büküm katsayısının hesapta kullanılan konvansiyonu makine dokümanıyla doğrulanmalıdır."
  ]
});

export function compareFieldMachineReference(referenceValues, comparisonValues) {
  if (!Array.isArray(referenceValues) || !comparisonValues || typeof comparisonValues !== "object") {
    throw new Error("Karşılaştırma için referans ve hesaplanan değerler gereklidir.");
  }
  return Object.freeze(referenceValues.map(item => {
    const raw = String(comparisonValues[item.key] ?? "").trim();
    if (!raw) return Object.freeze({ key: item.key, label: item.label, status: "not-entered" });
    if (typeof item.value === "string") {
      const same = raw.toLocaleUpperCase("tr-TR") === item.value.toLocaleUpperCase("tr-TR");
      return Object.freeze({ key: item.key, label: item.label, status: same ? "match" : "different", reference: item.value, actual: raw });
    }
    const actual = Number(raw.replace(",", "."));
    if (!Number.isFinite(actual)) throw new Error(item.label + " için geçerli bir sayı girin.");
    const difference = actual - item.value;
    return Object.freeze({
      key: item.key, label: item.label, status: "compared",
      reference: item.value, actual, difference,
      differencePercent: item.value === 0 ? null : difference / item.value * 100
    });
  }));
}
