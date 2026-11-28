const positive=(value,label)=>{const number=Number(value);if(!Number.isFinite(number)||number<=0)throw new Error(label+" geçerli ve sıfırdan büyük olmalıdır.");return number;};
const finite=(value,label)=>{const number=Number(value);if(!Number.isFinite(number))throw new Error(label+" sonlu bir sayı olmalıdır.");return number;};
const boundedPercent=(value,label)=>{const number=finite(value,label);if(number<0||number>100)throw new Error(label+" 0 ile 100 arasında olmalıdır.");return number;};
const readGeometry=(input,prefix,label)=>{
 const keys=["tubeDiameterMm","heightMm","bottomDiameterMm","topDiameterMm"];
 const values=keys.map(key=>String(input[prefix+key]??"").trim());
 if(values.every(value=>!value))return null;
 if(values.some(value=>!value))throw new Error(label+" geometri ölçülerinin tamamı bulunmalıdır.");
 return Object.freeze(Object.fromEntries(keys.map((key,index)=>[key,positive(values[index],label+" "+key)])));
};
const freezeScenario=scenario=>{
 const count=value=>{const number=finite(value,"Kops adedi");if(number<0||!Number.isInteger(number))throw new Error("Kops adedi negatif olmayan tam sayı olmalıdır.");return number;};
 return Object.freeze({
  finalYarnMassKg:positive(scenario.finalYarnMassKg,"Teorik iplik kütlesi"),
  sheathMassKg:positive(scenario.sheathMassKg,"Fitil kaynaklı kütle"),
  elastaneMassKg:finite(scenario.elastaneMassKg,"Elastan kütlesi"),
  yarnLengthKm:positive(scenario.yarnLengthKm,"İplik uzunluğu"),
  netCopMassG:positive(scenario.netCopMassG,"Net kops kütlesi"),
  copCountAvailable:count(scenario.copCountAvailable),
  requiredCopCount:count(scenario.requiredCopCount),
  targetDifferenceKg:finite(scenario.targetDifferenceKg,"Hedef kütle farkı"),
  targetCanBeMet:Boolean(scenario.targetCanBeMet),
  totalDraftRatio:positive(scenario.totalDraftRatio,"Matematiksel incelik oranı")
 });
};
export function createIntegratedScenarioSnapshot({name,input,result}){
 const clean=String(name||"").trim();
 if(!clean)throw new Error("Senaryo adı girilmelidir.");
 if(clean.length>48)throw new Error("Senaryo adı en fazla 48 karakter olabilir.");
 if(!input||!result||!Array.isArray(result.scenarios)||result.scenarios.length!==2)throw new Error("Geçerli bir simülasyon sonucu gereklidir.");
 const withoutElastane=result.scenarios.find(item=>item.type==="elastansız");
 const withElastane=result.scenarios.find(item=>item.type==="elastanlı");
 if(!withoutElastane||!withElastane)throw new Error("Elastanlı ve elastansız sonuçlar birlikte bulunmalıdır.");
 const fibreMix=(Array.isArray(input.fibres)?input.fibres:[]).filter(item=>String(item.name||"").trim()||String(item.percent??"").trim()).map(item=>{
  const name=String(item.name||"").trim();
  if(!name)throw new Error("Elyaf türünün adı eksik.");
  return Object.freeze({name,percent:positive(item.percent,"Elyaf yüzdesi")});
 });
 if(!fibreMix.length)throw new Error("Senaryo için hazır fitil elyaf karışımı gereklidir.");
 if(fibreMix.length>4||Math.abs(fibreMix.reduce((sum,item)=>sum+item.percent,0)-100)>1e-6)throw new Error("Hazır fitil elyaf yüzdelerinin toplamı %100 olmalıdır; en fazla dört tür girilebilir.");
 const elastanePercent=boundedPercent(input.elastanePercent??0,"Elastan yüzdesi");
 const lossPercent=boundedPercent(input.lossPercent??0,"Kayıp varsayımı yüzdesi");
 const inputs=Object.freeze({
  rovingCount:positive(input.rovingCount,"Fitil numarası"),
  rovingUnit:String(input.rovingUnit||""),
  rovingMassKg:positive(input.rovingMassKg,"Hazır fitil net miktarı"),
  fibreMix:Object.freeze(fibreMix),
  yarnCount:positive(input.yarnCount,"Nihai iplik numarası"),
  yarnUnit:String(input.yarnUnit||""),
  elastanePercent,
  lossPercent,
  targetKg:positive(input.targetKg,"Kilogram hedefi")
 });
 const referenceGeometry=readGeometry(input,"reference","Referans paket");
 const targetGeometry=readGeometry(input,"target","Hedef paket");
 const hasGeometry=referenceGeometry||targetGeometry;
 if(hasGeometry&&(!referenceGeometry||!targetGeometry))throw new Error("Ölçüm özeti için referans ve hedef paket geometrileri birlikte bulunmalıdır.");
 if(hasGeometry)positive(input.referenceNetYarnMassG,"Referans net iplik kütlesi");
 if(hasGeometry&&!result.packageModel)throw new Error("Girilen paket geometrileri için ölçüm tabanlı hesaplama sonucu gereklidir.");
 if(result.packageModel&&!hasGeometry)throw new Error("Ölçüm tabanlı sonuçta referans ve hedef paket geometrileri bulunmalıdır.");
 const packageModel=result.packageModel?Object.freeze({
  effectiveDensity:positive(result.packageModel.calibration.effectiveDensity,"Efektif paket yoğunluğu"),
  referenceVolumeCm3:positive(result.packageModel.calibration.yarnVolumeCm3,"Referans paket hacmi"),
  targetVolumeCm3:positive(result.packageModel.targetVolumeCm3,"Hedef paket hacmi"),
  estimatedNetCopMassG:positive(result.packageModel.estimatedNetCopMassG,"Tahmini net kops kütlesi"),
  referenceGeometry,
  targetGeometry,
  referenceNetYarnMassG:positive(input.referenceNetYarnMassG,"Referans net iplik kütlesi")
 }):null;
 return Object.freeze({
  name:clean,
  inputs,
  results:Object.freeze({elastaneFree:freezeScenario(withoutElastane),elastaneIncluded:freezeScenario(withElastane)}),
  packageModel
 });
}
