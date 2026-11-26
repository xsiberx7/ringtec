// Rieter G 38 machine-length equation from official Turkish V5 brochure, p.30.
// Configuration must be entered explicitly; no machine options are assumed.
import { integerNumber, requiredText } from "./validators.js";

const FIXED_LENGTH_MM = Object.freeze({
  "single-sided": Object.freeze({
    "roboload-wildload": 5828,
    "roboload": 5185,
    "winder-link": 4180
  }),
  "double-sided": Object.freeze({
    "roboload-wildload": 7284,
    "roboload": 6641,
    "winder-link": 5636
  })
});

function positiveResult(value) {
  if (!Number.isFinite(value) || value <= 0) throw new Error("G 38 makine uzunluğu sonlu ve sıfırdan büyük olmalıdır.");
  return value;
}

export function calculateRieterG38MachineLengthMm({
  spindleCount,
  spindleGaugeMm,
  suctionConfiguration,
  endConfiguration,
  intermediateDrive,
  rawMaterialCategory,
  special144SpindleConfiguration = false
}) {
  const count = integerNumber(spindleCount, "İğ sayısı");
  if (![70, 75].includes(spindleGaugeMm)) throw new Error("İğler arası mesafe 70 veya 75 mm olmalıdır.");
  const suction = requiredText(suctionConfiguration, "Emiş konfigürasyonu");
  const end = requiredText(endConfiguration, "Makine sonu konfigürasyonu");
  const imd = requiredText(intermediateDrive, "Ara tahrik seçimi");
  const material = requiredText(rawMaterialCategory, "Ham madde grubu");
  if (typeof special144SpindleConfiguration !== "boolean") throw new Error("144 iğ özel sipariş onayı geçersiz.");
  if (special144SpindleConfiguration && count !== 144) throw new Error("144 iğ özel sipariş seçeneği yalnızca 144 iğ sayısıyla kullanılabilir.");
  if (count === 144 && !special144SpindleConfiguration) throw new Error("144 iğ konfigürasyonu Rieter broşüründe yalnızca talep üzerine belirtilmiştir; özel sipariş seçimini açıkça onaylayın.");
  if (!Object.hasOwn(FIXED_LENGTH_MM, suction)) throw new Error("Desteklenmeyen emiş konfigürasyonu.");
  if (!Object.hasOwn(FIXED_LENGTH_MM[suction], end)) throw new Error("Desteklenmeyen makine sonu konfigürasyonu.");
  if (!["with-imd", "without-imd"].includes(imd)) throw new Error("Ara tahrik seçimi geçersiz.");
  if (!["cotton", "other"].includes(material)) throw new Error("Ham madde grubu geçersiz.");

  const maxSpindles = spindleGaugeMm === 70 ? 1824 : 1632;
  if (count < (special144SpindleConfiguration ? 144 : 288) || count > maxSpindles || count % 48 !== 0) {
    throw new Error("İğ sayısı 48'in katı olmalı ve seçilen özel konfigürasyonun alt/üst sınırları içinde kalmalıdır.");
  }
  if (suction === "single-sided" && count > 1440) {
    throw new Error("Tek taraflı emiş G 38 broşüründe en fazla 1.440 iğ için belirtilmiştir.");
  }
  if (suction === "double-sided" && (count < 1296 || imd !== "with-imd")) {
    throw new Error("Çift taraflı emiş 1.296 iğden itibaren ve ara tahrikle birlikte belirtilmiştir.");
  }
  if (imd === "without-imd") {
    const noImdLimit = spindleGaugeMm === 70 && material === "cotton" ? 1440 : 1248;
    if (count > noImdLimit) {
      throw new Error("Ara tahriksiz G 38 sınırı seçilen iğ aralığı ve ham madde grubu için aşılıyor.");
    }
  }

  const intermediateDriveMm = imd === "with-imd" ? 600 : 0;
  const fixedLengthMm = FIXED_LENGTH_MM[suction][end];
  const spindleSectionLengthMm = count / 2 * spindleGaugeMm;
  const totalLengthMm = positiveResult(spindleSectionLengthMm + intermediateDriveMm + fixedLengthMm);
  return Object.freeze({
    totalLengthMm,
    spindleSectionLengthMm,
    intermediateDriveMm,
    fixedLengthMm,
    spindleCount: count,
    spindleGaugeMm,
    suctionConfiguration: suction,
    endConfiguration: end,
    intermediateDrive: imd,
    rawMaterialCategory: material
  });
}
