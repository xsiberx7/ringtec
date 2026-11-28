import { rovingCountToTex } from "./roving-calculations.js";

const positive = (value, label) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) throw new Error(label + " sıfırdan büyük, sonlu bir sayı olmalıdır.");
  return number;
};
const percent = (value, label, allowZero = true) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < (allowZero ? 0 : Number.EPSILON) || number > 100) {
    throw new Error(label + " 0 ile 100 arasında olmalıdır.");
  }
  return number;
};

export function calculateIntegratedRovingToCopSimulation(input) {
  const rovingCount = positive(input.rovingCount, "Fitil numarası");
  const rovingUnit = String(input.rovingUnit || "").toLowerCase();
  const rovingTex = rovingCountToTex(rovingCount, rovingUnit);
  const rovingMassKg = positive(input.rovingMassKg, "Hazır fitil net miktarı");
  const yarnCount = positive(input.yarnCount, "Nihai iplik numarası");
  const yarnUnit = String(input.yarnUnit || "").toLowerCase();
  const yarnTex = rovingCountToTex(yarnCount, yarnUnit);
  const lossPercent = percent(input.lossPercent ?? 0, "Teorik fitil kayıp varsayımı");
  const targetKg = positive(input.targetKg, "Nihai kilogram hedefi");
  const netCopMassG = positive(input.netCopMassG, "Bir kops net iplik kütlesi");

  const fibres = Array.isArray(input.fibres) ? input.fibres : [];
  const activeFibres = fibres
    .filter(item => String(item.name || "").trim() !== "" || String(item.percent ?? "").trim() !== "")
    .map(item => ({
      name: String(item.name || "").trim(),
      percent: Number(item.percent)
    }));
  if (!activeFibres.length) throw new Error("Hazır fitil için en az bir elyaf türü ve yüzdesi girilmelidir.");
  for (const [index, fibre] of activeFibres.entries()) {
    if (!fibre.name) throw new Error((index + 1) + ". elyaf türünün adı eksik.");
    if (!Number.isFinite(fibre.percent) || fibre.percent <= 0 || fibre.percent > 100) {
      throw new Error(fibre.name + " yüzdesi 0'dan büyük ve 100 veya daha küçük olmalıdır.");
    }
  }
  const blendTotalPercent = activeFibres.reduce((sum, item) => sum + item.percent, 0);
  if (Math.abs(blendTotalPercent - 100) > 0.000001) {
    throw new Error("Hazır fitil elyaf yüzdelerinin toplamı %100 olmalıdır. Mevcut toplam: " + blendTotalPercent + "%.");
  }

  const netSheathMassKg = rovingMassKg * (1 - lossPercent / 100);
  const fibreMassBreakdown = activeFibres.map(item => Object.freeze({
    name: item.name,
    percent: item.percent,
    inputMassKg: rovingMassKg * item.percent / 100,
    retainedMassKg: netSheathMassKg * item.percent / 100
  }));

  const scenarios = [0, Number(input.elastanePercent ?? 0)].map((elastanePercent, index) => {
    const isElastane = index === 1;
    if (isElastane) percent(elastanePercent, "Nihai iplikte elastan kütle payı", false);
    const finalTex = yarnTex;
    const sheathTex = finalTex * (1 - elastanePercent / 100);
    if (sheathTex <= 0) throw new Error("Elastan yüzdesi %100'den küçük olmalıdır.");
    if (rovingTex <= sheathTex) {
      throw new Error("Fitil tex değeri, hesaplanan fitil kaynaklı iplik bileşeni tex değerinden büyük olmalıdır. Girdileri kontrol edin.");
    }
    const totalDraftRatio = rovingTex / sheathTex;
    const finalYarnMassKg = netSheathMassKg / (1 - elastanePercent / 100);
    const elastaneMassKg = finalYarnMassKg - netSheathMassKg;
    const yarnLengthKm = finalYarnMassKg * 1000 / finalTex;
    const copCountAvailable = Math.floor(finalYarnMassKg * 1000 / netCopMassG);
    const requiredCopCount = Math.ceil(targetKg * 1000 / netCopMassG);
    const targetCopMassKg = requiredCopCount * netCopMassG / 1000;
    return Object.freeze({
      type: isElastane ? "elastanlı" : "elastansız",
      elastanePercent,
      elastaneMassKg,
      sheathMassKg: netSheathMassKg,
      finalYarnMassKg,
      finalTex,
      sheathTex,
      totalDraftRatio,
      yarnLengthKm,
      copCountAvailable,
      requiredCopCount,
      targetCopMassKg,
      targetDifferenceKg: finalYarnMassKg - targetKg,
      targetCanBeMet: finalYarnMassKg + 1e-9 >= targetKg
    });
  });

  return Object.freeze({
    rovingTex,
    yarnTex,
    rovingMassKg,
    lossPercent,
    netSheathMassKg,
    targetKg,
    netCopMassG,
    blendTotalPercent,
    fibreMassBreakdown: Object.freeze(fibreMassBreakdown),
    scenarios: Object.freeze(scenarios)
  });
}
