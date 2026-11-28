const positive=(value,label)=>{const number=Number(value);if(!Number.isFinite(number)||number<=0)throw new Error(label+" geçerli ve sıfırdan büyük olmalıdır.");return number;};
const finite=(value,label)=>{const number=Number(value);if(!Number.isFinite(number))throw new Error(label+" sonlu bir sayı olmalıdır.");return number;};
const freezeScenario=(scenario)=>Object.freeze({
 finalYarnMassKg:finite(scenario.finalYarnMassKg,"Teorik iplik kütlesi"),
 sheathMassKg:finite(scenario.sheathMassKg,"Fitil kaynaklı kütle"),
 elastaneMassKg:finite(scenario.elastaneMassKg,"Elastan kütlesi"),
 yarnLengthKm:finite(scenario.yarnLengthKm,"İplik uzunluğu"),
 netCopMassG:finite(scenario.netCopMassG,"Net kops kütlesi"),
 copCountAvailable:finite(scenario.copCountAvailable,"Mevcut kops adedi"),
 requiredCopCount:finite(scenario.requiredCopCount,"Gerekli kops adedi"),
 targetDifferenceKg:finite(scenario.targetDifferenceKg,"Hedef kütle farkı"),
 targetCanBeMet:Boolean(scenario.targetCanBeMet),
 totalDraftRatio:finite(scenario.totalDraftRatio,"Matematiksel incelik oranı")
});
export function createIntegratedScenarioSnapshot({name,input,result}){
 const clean=String(name||"").trim();
 if(!clean)throw new Error("Senaryo adı girilmelidir.");
 if(clean.length>48)throw new Error("Senaryo adı en fazla 48 karakter olabilir.");
 if(!input||!result||!Array.isArray(result.scenarios)||result.scenarios.length!==2)throw new Error("Geçerli bir simülasyon sonucu gereklidir.");
 const withoutElastane=result.scenarios.find(item=>item.type==="elastansız");
 const withElastane=result.scenarios.find(item=>item.type==="elastanlı");
 if(!withoutElastane||!withElastane)throw new Error("Elastanlı ve elastansız sonuçlar birlikte bulunmalıdır.");
 const fibreMix=(Array.isArray(input.fibres)?input.fibres:[]).filter(item=>String(item.name||"").trim()).map(item=>Object.freeze({name:String(item.name).trim(),percent:finite(item.percent,"Elyaf yüzdesi")}));
 if(!fibreMix.length)throw new Error("Senaryo için hazır fitil elyaf karışımı gereklidir.");
 const inputs=Object.freeze({
  rovingCount:positive(input.rovingCount,"Fitil numarası"),
  rovingUnit:String(input.rovingUnit||""),
  rovingMassKg:positive(input.rovingMassKg,"Hazır fitil net miktarı"),
  fibreMix:Object.freeze(fibreMix),
  yarnCount:positive(input.yarnCount,"Nihai iplik numarası"),
  yarnUnit:String(input.yarnUnit||""),
  elastanePercent:finite(input.elastanePercent||0,"Elastan yüzdesi"),
  lossPercent:finite(input.lossPercent||0,"Kayıp varsayımı yüzdesi"),
  targetKg:positive(input.targetKg,"Kilogram hedefi")
 });
 const packageModel=result.packageModel?Object.freeze({
  effectiveDensity:finite(result.packageModel.calibration.effectiveDensity,"Efektif paket yoğunluğu"),
  referenceVolumeCm3:finite(result.packageModel.calibration.yarnVolumeCm3,"Referans paket hacmi"),
  targetVolumeCm3:finite(result.packageModel.targetVolumeCm3,"Hedef paket hacmi"),
  estimatedNetCopMassG:finite(result.packageModel.estimatedNetCopMassG,"Tahmini net kops kütlesi")
 }):null;
 return Object.freeze({
  name:clean,
  inputs,
  results:Object.freeze({elastaneFree:freezeScenario(withoutElastane),elastaneIncluded:freezeScenario(withElastane)}),
  packageModel
 });
}
