import { parseLocalizedNumber } from "./roving-runtime-form.js";
import { elastaneInventoryYieldBalance } from "../core/core-yarn-calculations.js";

function common(engine, raw) {
  const filamentTex = engine.run("ring.core-yarn.elastane-tex-from-linear-density", {
    value: parseLocalizedNumber(raw.elastaneCount, "Elastan numarası"),
    unit: raw.elastaneUnit
  }).value;
  const draftRatio = raw.draftMethod === "speeds"
    ? engine.run("ring.core-yarn.draft-from-speeds", {
        deliverySpeedMMin: parseLocalizedNumber(raw.deliverySpeedMMin, "Ring çıkış hızı"),
        feedSpeedMMin: parseLocalizedNumber(raw.elastaneFeedSpeedMMin, "Elastan besleme hızı")
      }).value
    : parseLocalizedNumber(raw.elastaneDraftRatio, "Elastan çekim oranı");
  const finalElastaneTex = engine.run("ring.core-yarn.final-elastane-from-draft", {
    undraftedElastaneTex: filamentTex,
    draftRatio
  }).value;
  const yarnTex = engine.run("ring.count.to-tex", {
    value: parseLocalizedNumber(raw.yarnCount, "Nihai iplik numarası"),
    unit: raw.yarnUnit
  }).value;
  const elastanePercent = engine.run("ring.core-yarn.elastane-percent-from-tex", {
    totalYarnTex: yarnTex,
    finalElastaneTex
  }).value;
  if (!(elastanePercent > 0 && elastanePercent < 100)) {
    throw new Error("Hesaplanan elastan oranı yüzde 0 ile 100 arasında olmalıdır.");
  }
  return { filamentTex, draftRatio, finalElastaneTex, yarnTex, elastanePercent };
}

function yieldResult(engine, elastaneMassKg, elastanePercent, lossPercent) {
  const finalYarnKg = engine.run("ring.core-yarn.elastane-yield-from-mass", {
    elastaneMassKg,
    finalElastanePercent: elastanePercent,
    elastaneLossPercent: lossPercent
  }).value;
  const usableElastaneKg = elastaneMassKg * (1 - lossPercent / 100);
  return Object.freeze({
    elastaneMassKg,
    usableElastaneKg,
    finalYarnKg,
    sheathKg: finalYarnKg - usableElastaneKg,
    elastanePercent
  });
}

export function calculateElastaneBobbinYield(engine, raw) {
  const c = common(engine, raw);
  const gross = parseLocalizedNumber(raw.grossBobbinGrams, "Dolu elastan bobini ağırlığı");
  const tare = parseLocalizedNumber(raw.emptyBobbinTareGrams, "Boş bobin darası");
  const count = parseLocalizedNumber(raw.bobbinCount, "Bobin adedi");
  if (!Number.isInteger(count) || count < 1) throw new Error("Bobin adedi en az 1 olan tam sayı olmalıdır.");
  const netPerBobbin = engine.run("ring.package.net-cop-weight", {
    grossBobbinGrams: gross,
    cardboardTubeTareGrams: tare
  }).value;
  const netKg = netPerBobbin * count / 1000;
  const loss = parseLocalizedNumber(raw.elastaneLossPercent, "Elastan kayıp yüzdesi");
  return Object.freeze({
    ...c,
    bobbinCount: count,
    netPerBobbinGrams: netPerBobbin,
    ...yieldResult(engine, netKg, c.elastanePercent, loss)
  });
}

export function calculateElastaneStockYield(engine, raw) {
  const c = common(engine, raw);
  const stockKg = parseLocalizedNumber(raw.stockElastaneKg, "Depodaki elastan miktarı");
  const loss = parseLocalizedNumber(raw.elastaneLossPercent, "Elastan kayıp yüzdesi");
  return Object.freeze({
    ...c,
    ...yieldResult(engine, stockKg, c.elastanePercent, loss)
  });
}


export function calculateElastaneInventoryYield(engine, raw) {
  const c = common(engine, raw);
  const result = elastaneInventoryYieldBalance({
    elastaneStockKg: parseLocalizedNumber(raw.inventoryElastaneKg, "Mevcut elastan miktarı"),
    sheathStockKg: parseLocalizedNumber(raw.sheathStockKg, "Mevcut kılıf lifi miktarı"),
    finalElastanePercent: c.elastanePercent,
    elastaneLossPercent: parseLocalizedNumber(raw.elastaneLossPercent, "Elastan kayıp yüzdesi")
  });
  return Object.freeze({ ...c, ...result });
}
