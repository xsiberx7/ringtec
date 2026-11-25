// Transparent formula metadata for the RINGTEX educational calculators.
// Status describes documentation maturity, not external certification.
export const FORMULA_CATALOG = Object.freeze({
  count: {
    id: "COUNT-001",
    title: "İplik numarası dönüşümü",
    expression: "Tex = 1000 / Nm; Tex = 590.5 / Ne; Tex = dTex / 10",
    inputs: "Nm, Ne veya dTex",
    output: "Tex ve eşdeğer numara sistemleri",
    assumptions: "Ne için kullanılan 590,5 dönüşüm sabiti bu uygulamanın tanımlı konvansiyonudur.",
    status: "Tanımlı birim dönüşümü",
    relatedTopicIds: ["YARN", "CALCULATIONS"]
  },
  twist: {
    id: "TWIST-001",
    title: "Büküm dönüşümü ve katsayı göstergeleri",
    expression: "TPI = TPM / 39.3701; αm = TPM × √Tex / 1000",
    inputs: "TPM ve Tex",
    output: "TPI ve katsayı göstergeleri",
    assumptions: "Katsayı formülleri farklı teknik kaynaklarda farklı tanımlanabilir; burada gösterilen metrik/İngiliz göstergeleri evrensel standart olarak sunulmaz.",
    status: "Katsayı kaynağı doğrulaması gerekli",
    relatedTopicIds: ["YARN", "PARAMETERS", "CALCULATIONS"]
  },
  draft: {
    id: "DRAFT-001",
    title: "Toplam draft",
    expression: "Toplam draft = D₁ × D₂ × … × Dₙ",
    inputs: "Seri bağlı draft kademeleri",
    output: "Boyutsuz toplam draft",
    assumptions: "Kademelerin aynı işlem hattında seri çarpıldığı kabul edilir; makine akış şeması ayrıca incelenmelidir.",
    status: "Tanımlı matematiksel model",
    relatedTopicIds: ["SPINNING", "MACHINES", "PARAMETERS", "CALCULATIONS"]
  },
  draftDistribution: {id:"DRAFT-DIST-001",title:"Toplam draft ve teorik oran dağılımı",expression:"Toplam draft = giriş fitil Tex / hedef iplik Tex; kalan matematiksel oran = toplam / (A × B)",inputs:"Giriş ve hedef Tex ile örnek kademe oranları",output:"Toplam draft ve kalan matematiksel oran",assumptions:"Matematiksel gösterimdir; fiziksel makine kademesi veya gerçek çalışma ayarı önermez.",status:"Teorik matematik; makine şeması doğrulanmalı",relatedTopicIds:["SPINNING","MACHINES","PARAMETERS","CALCULATIONS"]},
  velocityRatio: {id:"VELOCITY-RATIO-001",title:"Genel hız oranı",expression:"Oran = hız B / hız A",inputs:"İki referans hız",output:"Boyutsuz hız oranı",assumptions:"Genel aritmetik oran; gerçek çekim sistemi veya makine ayarı değildir.",status:"Matematiksel model",relatedTopicIds:["SPINNING","MACHINES","PARAMETERS","CALCULATIONS"]},\n  production: {
    id: "RING-PROD-001",
    title: "Ring makinesi teorik üretimi",
    expression: "kg/h = (rpm / TPM) × (Tex / 1000) × iğ × 60 × (verim / 100) / 1000",
    inputs: "İğ devri, TPM, Tex, iğ sayısı, varsayılan verim",
    output: "Teorik kg/saat",
    assumptions: "Sabit hız ve verim varsayılır. Kopuş, duruş, bobin değişimi, kalite kaybı ve makine sınırları dahil değildir.",
    status: "Teorik model; saha doğrulaması gerekli",
    relatedTopicIds: ["YARN", "SPINNING", "MACHINES", "PARAMETERS", "CALCULATIONS"]
  },
  roving: {id:"ROVING-001",title:"Ring fitil besleme teorik parametreleri",expression:"Draft = fitil Tex / son iplik Tex; basit flyer RPM = teslim hızı (m/dak) × fitil TPM; kg/h = teslim hızı × fitil Tex / 1000 × bobin sayısı × 60 × verim / 100 / 1000",inputs:"Fitil Tex, son iplik Tex, fitil bükümü TPM, teslim hızı m/dak, fitil/pozisyon sayısı ve varsayımsal verim",output:"Draft oranı, basit modelde flyer devri ve teorik kg/saat",assumptions:"Bu model eğitim amaçlı sadeleştirmedir. Makine dişli düzeni, gerçek çekim, sarım, bobin büyümesi, kopuş ve üretici limitlerini modellemez. Teknik kaynakla doğrulama gerekir.",status:"Sadeleştirilmiş teorik model; makineye göre doğrulama gerekli",relatedTopicIds:["YARN","SPINNING","MACHINES","PARAMETERS","CALCULATIONS"]},
  cop: {
    id: "COP-001",
    title: "Kops ağırlığı",
    expression: "Net kops (g) = brüt (g) − dara (g); toplam (kg) = net × adet / 1000",
    inputs: "Brüt gram, dara gram, kops adedi",
    output: "Net kops gramı ve toplam kilogram",
    assumptions: "Bütün kopsların aynı brüt ve dara ağırlığına sahip olduğu kabul edilir.",
    status: "Tanımlı aritmetik model",
    relatedTopicIds: ["YARN", "CALCULATIONS"]
  },
  compare: {
    id: "SCENARIO-001",
    title: "Teorik üretim senaryosu karşılaştırması",
    expression: "A ve B için aynı teorik ring üretim modeli ayrı ayrı uygulanır; fark = B − A",
    inputs: "Her senaryo için iğ devri, TPM, Tex, iğ sayısı ve varsayılan verim",
    output: "İki teorik kg/saat değeri ve mutlak fark",
    assumptions: "Sonuçlar yalnızca aynı teorik modelin karşılaştırmasıdır; saha performansı veya gerçek üretim verisi değildir.",
    status: "Teorik karşılaştırma; saha doğrulaması gerekli",
    relatedTopicIds: ["SPINNING", "MACHINES", "PARAMETERS", "CALCULATIONS"]
  },
  elastane: {
    id: "ELASTANE-001",
    title: "Ağırlıkça bileşen dağılımı",
    expression: "Bileşen ağırlığı = toplam × yüzde / 100",
    inputs: "Toplam ağırlık ve yüzde",
    output: "Bileşen ve kalan ağırlık",
    assumptions: "Yalnızca ağırlık yüzdesi dağılımıdır; elastan besleme, çekim veya makine ayarı hesabı değildir.",
    status: "Tanımlı aritmetik model",
    relatedTopicIds: ["FIBER", "YARN", "CALCULATIONS"]
  }
});

export function getFormulaInfo(panelId) {
  const item = FORMULA_CATALOG[panelId];
  if (!item) throw new Error("Unknown formula panel.");
  return item;
}

export function formatCalculationValue(value, fractionDigits = 6) {
  if (!Number.isFinite(Number(value))) throw new Error("A finite numeric value is required.");
  if (!Number.isInteger(fractionDigits) || fractionDigits < 0 || fractionDigits > 12) {
    throw new Error("fractionDigits must be an integer from 0 to 12.");
  }
  return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: fractionDigits }).format(Number(value));
}
