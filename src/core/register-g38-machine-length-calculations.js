// Rieter G 38 machine-length calculation, source-bound to brochure 3236-v5 tr 2410.
import { calculateRieterG38MachineLengthMm } from "./g38-machine-length-calculations.js";

export function createG38MachineLengthCalculationDefinitions() {
  return [{
    id: "rieter.g38.machine-length",
    label: "Rieter G 38 toplam makine uzunluğu",
    domain: "ring-spinning",
    version: "1.0.0",
    source: "Rieter G 38 Türkçe teknik broşürü, doküman 3236-v5 tr 2410, sayfa 30.",
    provenance: {
      sourceType: "manufacturer-official-brochure",
      reference: "https://www.rieter.com/fileadmin/user_upload/products/documents/systems/end-spinning/rieter-g-38-ring-spinning-machine-brochure-3236-v5-94319-tr.pdf",
      revision: "3236-v5 tr 2410, p.30",
      accessedAt: "2026-11-26",
      notes: "Formül ve sabit C değerleri Rieter makine uzunluğu tablosundan alınmıştır; makine opsiyonları kullanıcı tarafından açıkça seçilir."
    },
    assumptions: [
      "L = (iğ sayısı / 2 × iğler arası mesafe) + ara tahrik (IMD) + emiş/makine sonu konfigürasyonuna ait sabit C.",
      "Ara tahrik varsa 600 mm eklenir; yoksa 0 mm eklenir.",
      "Tek taraflı emiş en fazla 1.440 iğ için; çift taraflı emiş 1.296 iğden itibaren ve ara tahrikle birlikte kullanılır.",
      "Ara tahriksiz kapasite 1.248 iğe kadar tüm ham maddeler; 70 mm iğ aralığında %100 pamuk için 1.440 iğe kadardır.",
      "Standart minimum 288 iğdir; broşürde 144 iğ yalnızca talep üzerine belirtilir ve hesapta ayrı özel sipariş onayıyla seçilmelidir.",
      "Sonuç makine yerleşim uzunluğu için broşürdeki geometrik hesaplamadır; saha servis boşlukları, bina kolonları ve müşteri özel donanımları dahil değildir."
    ],
    inputs: [
      { name: "spindleCount", type: "number", integer: true, min: 144 },
      { name: "special144SpindleConfiguration", type: "boolean", required: false },
      { name: "spindleGaugeMm", type: "number", enum: [70, 75] },
      { name: "suctionConfiguration", type: "string", enum: ["single-sided", "double-sided"] },
      { name: "endConfiguration", type: "string", enum: ["roboload-wildload", "roboload", "winder-link"] },
      { name: "intermediateDrive", type: "string", enum: ["with-imd", "without-imd"] },
      { name: "rawMaterialCategory", type: "string", enum: ["cotton", "other"] }
    ],
    outputUnit: "mm",
    formula: "L = (iğ sayısı / 2 × iğler arası mesafe) + IMD (600 mm veya 0) + C (emiş ve makine sonu konfigürasyonuna bağlı sabit)",
    calculate: (input) => calculateRieterG38MachineLengthMm(input).totalLengthMm
  }];
}
