// Ring-spinning calculation helpers. Every helper is limited to ring-yarn engineering.
import { positiveNumber, finiteNumber } from "./validators.js";
const positive=(v,n)=>positiveNumber(v,n);
export function toTex(value,unit){
 value=positive(value,"Count");
 switch(unit){case"tex":return value;case"dtex":return value/10;case"nm":return 1000/value;case"ne":return 590.5/value;default:throw Error("Unsupported unit");}
}
export function fromTex(tex){
 tex=positive(tex,"Tex");
 return {tex,nm:1000/tex,ne:590.5/tex,dtex:tex*10};
}
export function twistConversions(tpm) {
 tpm = positive(tpm, "TPM");
 const tpi = tpm / 39.3701;
 if (!Number.isFinite(tpi) || tpi <= 0) throw Error("TPI dönüşüm sonucu sonlu ve pozitif olmalıdır.");
 return { tpm, tpi };
}
export function twistCoefficient(tex,tpm){
 tex=positive(tex,"Tex");tpm=positive(tpm,"TPM");
 const nm = 1000 / tex;
 // Metric alpha uses TPM / sqrt(Nm). TPM × sqrt(tex) is a distinct tex-based twist multiple.
 const alphaMetric = tpm / Math.sqrt(nm);
 const ne = 590.5 / tex;
 const tpi = twistConversions(tpm).tpi;
 const alphaEnglish = tpi / Math.sqrt(ne);
 if (![alphaMetric, alphaEnglish].every(value => Number.isFinite(value) && value > 0)) {
  throw Error("Büküm katsayısı sonucu sonlu ve pozitif olmalıdır.");
 }
 return {alphaMetric,alphaEnglish,conventionNote:"alpha_m = TPM / sqrt(Nm); alpha_e = TPI / sqrt(Ne). The tex-based twist multiple TPM × sqrt(tex) is a separate convention."};
}
export function multiplyDrafts(drafts){if(!Array.isArray(drafts)||drafts.length===0)throw Error("Draft list required.");return drafts.reduce((p,v)=>p*positive(v,"Draft"),1);}
// Gross bobbin weight includes yarn plus its cardboard tube; tare is the empty cardboard tube only.
export function copWeight(grossBobbinGrams,cardboardTubeTareGrams,bobbinCount){
 grossBobbinGrams=positive(grossBobbinGrams,"Dolu bobin ağırlığı");
 cardboardTubeTareGrams=finiteNumber(cardboardTubeTareGrams,"Karton masura darası");
 bobbinCount=positive(bobbinCount,"Bobin adedi");
 if(!Number.isInteger(bobbinCount))throw Error("Bobin adedi tam sayı olmalıdır.");
 if(cardboardTubeTareGrams<0||grossBobbinGrams<=cardboardTubeTareGrams)throw Error("Dolu bobin ağırlığı karton masura darasından büyük olmalıdır.");
 const netYarnPerBobbinGrams=grossBobbinGrams-cardboardTubeTareGrams;
 return {grossBobbinGrams,cardboardTubeTareGrams,netYarnPerBobbinGrams,netCopGrams:netYarnPerBobbinGrams,totalKg:netYarnPerBobbinGrams*bobbinCount/1000};
}
export function compareRingMachineScenarios(scenarios){
 if(!Array.isArray(scenarios)||scenarios.length<2)throw Error("En az iki ring makinesi senaryosu gereklidir.");
 return scenarios.map((scenario,index)=>{
  if(!scenario||typeof scenario!=="object"||Array.isArray(scenario))throw Error("Her senaryo bir nesne olmalıdır.");
  if(!scenario.machineModel)throw Error("Her senaryoda ring makinesi modeli belirtilmelidir.");
  return {scenario:index+1,...scenario};
 });
}


// Roving package depletion estimates use linear density and entered ring process inputs.
// These are continuous-running theoretical estimates, not machine-specific settings.
export function rovingPackageLength(netRovingGrams, rovingTex) {
  netRovingGrams = positive(netRovingGrams, "Net fitil ağırlığı");
  rovingTex = positive(rovingTex, "Fitil tex");
  return netRovingGrams * 1000 / rovingTex;
}
export function ringRovingFeedMetrics({ spindleRpm, twistTpm, rovingTex, outputYarnTex }) {
  spindleRpm = positive(spindleRpm, "İğ devri");
  twistTpm = positive(twistTpm, "Büküm TPM");
  rovingTex = positive(rovingTex, "Fitil tex");
  outputYarnTex = positive(outputYarnTex, "Çıkış ipliği tex");
  if (rovingTex <= outputYarnTex) throw Error("Fitil tex, çıkış ipliği tex değerinden büyük olmalıdır.");
  const deliverySpeedMPerMin = spindleRpm / twistTpm;
  const totalDraft = rovingTex / outputYarnTex;
  const rovingFeedSpeedMPerMin = deliverySpeedMPerMin / totalDraft;
  return { deliverySpeedMPerMin, totalDraft, rovingFeedSpeedMPerMin };
}
export function rovingPackageRuntimeMinutes({ netRovingGrams, rovingTex, spindleRpm, twistTpm, outputYarnTex }) {
  netRovingGrams = positive(netRovingGrams, "Kalan net fitil ağırlığı");
  const metrics = ringRovingFeedMetrics({ spindleRpm, twistTpm, rovingTex, outputYarnTex });
  const remainingLengthM = rovingPackageLength(netRovingGrams, rovingTex);
  return { ...metrics, remainingLengthM, runtimeMinutes: remainingLengthM / metrics.rovingFeedSpeedMPerMin, runtimeHours: remainingLengthM / metrics.rovingFeedSpeedMPerMin / 60 };
}
export function ringRovingMachineConsumptionKgPerHour({ spindleRpm, twistTpm, rovingTex, outputYarnTex, machineSpindleCount, activeSpindleCount }) {
  const metrics = ringRovingFeedMetrics({ spindleRpm, twistTpm, rovingTex, outputYarnTex });
  machineSpindleCount = positive(machineSpindleCount, "Makine toplam iğ sayısı");
  activeSpindleCount = positive(activeSpindleCount, "Aktif iğ sayısı");
  if (!Number.isInteger(machineSpindleCount) || !Number.isInteger(activeSpindleCount)) throw Error("İğ sayıları tam sayı olmalıdır.");
  if (activeSpindleCount > machineSpindleCount) throw Error("Aktif iğ sayısı makinenin toplam iğ sayısını aşamaz.");
  const kgPerHour = rovingTex * metrics.rovingFeedSpeedMPerMin * activeSpindleCount * 0.00006;
  return { ...metrics, machineSpindleCount, activeSpindleCount, rovingKgPerHour: kgPerHour };
}
