const positive=(value,label)=>{const number=Number(value);if(!Number.isFinite(number)||number<=0)throw new Error(label+" geçerli ve sıfırdan büyük olmalıdır.");return number;};
const finite=(value,label)=>{const number=Number(value);if(!Number.isFinite(number))throw new Error(label+" sonlu bir sayı olmalıdır.");return number;};
const boundedPercent=(value,label)=>{const number=finite(value,label);if(number<0||number>100)throw new Error(label+" 0 ile 100 arasında olmalıdır.");return number;};
const readGeometry=(input,prefix,label)=>{
 const keys=["tubeDiameterMm","heightMm","bottomDiameterMm","topDiameterMm"];
 const values=keys.map(key=>String(input[prefix+key]??"").trim());
 if(values.every(value=>!value))return null;
 if(values.some(value=>!value))throw new Error(label+" geometri ölçülerinin tamamı bulunmalıdır.");
 const geometry=Object.fromEntries(keys.map((key,index)=>[key,positive(values[index],label+" "+key)]));
 if(geometry.bottomDiameterMm<=geometry.tubeDiameterMm||geometry.topDiameterMm<=geometry.tubeDiameterMm)throw new Error(label+" paket çapları masura dış çapından büyük olmalıdır.");
 return Object.freeze(geometry);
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
 if(result.scenarios.some(item=>!item||typeof item!=="object"||Array.isArray(item)))throw new Error("Simülasyon senaryo kayıtlarının yapısı geçersiz.");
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
 const hasPackageModel=result.packageModel!==null&&result.packageModel!==undefined;
 if(hasGeometry&&!hasPackageModel)throw new Error("Girilen paket geometrileri için ölçüm tabanlı hesaplama sonucu gereklidir.");
 if(hasPackageModel&&!hasGeometry)throw new Error("Ölçüm tabanlı sonuçta referans ve hedef paket geometrileri bulunmalıdır.");
 let packageModel=null;
 if(hasPackageModel){
  const model=result.packageModel;
  if(!model||typeof model!=="object"||Array.isArray(model))throw new Error("Ölçüm tabanlı paket modeli nesne olmalıdır.");
  const calibration=model.calibration;
  if(!calibration||typeof calibration!=="object"||Array.isArray(calibration))throw new Error("Paket kalibrasyon verisi geçersiz.");
  packageModel=Object.freeze({
   effectiveDensity:positive(calibration.effectiveDensity,"Efektif paket yoğunluğu"),
   referenceVolumeCm3:positive(calibration.yarnVolumeCm3,"Referans paket hacmi"),
   targetVolumeCm3:positive(model.targetVolumeCm3,"Hedef paket hacmi"),
   estimatedNetCopMassG:positive(model.estimatedNetCopMassG,"Tahmini net kops kütlesi"),
   referenceGeometry,
   targetGeometry,
   referenceNetYarnMassG:positive(input.referenceNetYarnMassG,"Referans net iplik kütlesi")
  });
 }
 return Object.freeze({
  name:clean,
  inputs,
  results:Object.freeze({elastaneFree:freezeScenario(withoutElastane),elastaneIncluded:freezeScenario(withElastane)}),
  packageModel
 });
}


const csvCell=value=>{
 let text=String(value??"");
 if(typeof value==="string"&&/^[\s\uFEFF]*[=+\-@]/u.test(text))text="'"+text;
 return '"'+text.replace(/"/g,'""')+'"';
};
const geometryFields=geometry=>geometry?[geometry.tubeDiameterMm,geometry.heightMm,geometry.bottomDiameterMm,geometry.topDiameterMm]:["","","",""];
const csvHeaders=["Senaryo","Fitil numarası","Fitil birimi","Fitil net kg","Elyaf karışımı","Nihai iplik numarası","İplik birimi","Elastan %","Kayıp varsayımı %","Hedef kg","Referans masura çapı mm","Referans yükseklik mm","Referans alt çap mm","Referans üst çap mm","Referans net iplik kütlesi g","Hedef masura çapı mm","Hedef yükseklik mm","Hedef alt çap mm","Hedef üst çap mm","Efektif yoğunluk g/cm3","Referans paket hacmi cm3","Hedef paket hacmi cm3","Tahmini net kops g","Elastansız iplik kg","Elastansız uzunluk km","Elastanlı iplik kg","Elastanlı uzunluk km","Elastan kütlesi kg","Net kops g","Mevcut kops adedi","Gerekli kops adedi","Hedef farkı kg","Hedef karşılanıyor"];
const validText=value=>typeof value==="string";
const validNumber=value=>typeof value==="number"&&Number.isFinite(value);
const validateGeometry=(geometry,label)=>{
 if(!geometry||typeof geometry!=="object")throw new Error(label+" geometrisi eksik.");
 for(const key of ["tubeDiameterMm","heightMm","bottomDiameterMm","topDiameterMm"])if(!validNumber(geometry[key])||geometry[key]<=0)throw new Error(label+" geometrisi geçersiz.");
 if(geometry.bottomDiameterMm<=geometry.tubeDiameterMm||geometry.topDiameterMm<=geometry.tubeDiameterMm)throw new Error(label+" paket çapları masura dış çapından büyük olmalıdır.");
};
const validateResult=(result,label)=>{
 if(!result||typeof result!=="object")throw new Error(label+" sonuç nesnesi geçersiz.");
 const numeric=["finalYarnMassKg","sheathMassKg","elastaneMassKg","yarnLengthKm","netCopMassG","copCountAvailable","requiredCopCount","targetDifferenceKg","totalDraftRatio"];
 for(const key of numeric)if(!validNumber(result[key]))throw new Error(label+" sonuç alanı geçersiz: "+key+".");
 for(const key of ["finalYarnMassKg","sheathMassKg","yarnLengthKm","netCopMassG","totalDraftRatio"])if(result[key]<=0)throw new Error(label+" sonuç alanı pozitif olmalıdır: "+key+".");
 for(const key of ["copCountAvailable","requiredCopCount"])if(!Number.isInteger(result[key])||result[key]<0)throw new Error(label+" kops sayısı negatif olmayan tam sayı olmalıdır.");
 if(result.elastaneMassKg<0)throw new Error(label+" elastan kütlesi negatif olamaz.");
 if(typeof result.targetCanBeMet!=="boolean")throw new Error(label+" hedef durumu geçersiz.");
};
const scenarioRow=s=>{
 if(!s||!validText(s.name)||!s.name.trim()||s.name.length>48||!s.inputs||typeof s.inputs!=="object"||!s.results||typeof s.results!=="object")throw new Error("CSV raporunda geçersiz senaryo bulundu.");
 const i=s.inputs;
 for(const key of ["rovingUnit","yarnUnit"])if(!["tex","dtex","nm","ne"].includes(i[key]))throw new Error("CSV raporunda birim alanı geçersiz.");
 for(const key of ["rovingCount","rovingMassKg","yarnCount","elastanePercent","lossPercent","targetKg"])if(!validNumber(i[key]))throw new Error("CSV raporunda giriş alanı geçersiz: "+key+".");
 if(i.rovingCount<=0||i.rovingMassKg<=0||i.yarnCount<=0||i.targetKg<=0||i.elastanePercent<0||i.elastanePercent>100||i.lossPercent<0||i.lossPercent>100)throw new Error("CSV raporunda giriş değeri sınır dışında.");
 if(!Array.isArray(i.fibreMix)||i.fibreMix.length<1||i.fibreMix.length>4||i.fibreMix.some(f=>!f||!validText(f.name)||!f.name.trim()||!validNumber(f.percent)||f.percent<=0)||Math.abs(i.fibreMix.reduce((sum,f)=>sum+f.percent,0)-100)>1e-6)throw new Error("CSV raporunda elyaf karışımı geçersiz.");
 validateResult(s.results.elastaneFree,"Elastansız"); validateResult(s.results.elastaneIncluded,"Elastanlı");
 const free=s.results.elastaneFree,included=s.results.elastaneIncluded;
 const close=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
 const check=(condition,message)=>{if(!condition)throw new Error("CSV raporunda senaryo tutarsızlığı: "+message);};
 check(close(free.elastaneMassKg,0),"elastansız sonuçta elastan kütlesi sıfır olmalıdır.");
 for(const [label,r] of [["Elastansız",free],["Elastanlı",included]]){
  check(close(r.finalYarnMassKg,r.sheathMassKg+r.elastaneMassKg),label+" kütle dengesi uyuşmuyor.");
  check(close(r.targetDifferenceKg,r.finalYarnMassKg-i.targetKg),label+" hedef farkı uyuşmuyor.");
  check(r.targetCanBeMet===(r.finalYarnMassKg+1e-9>=i.targetKg),label+" hedef durumu kütleyle uyuşmuyor.");
  check(r.copCountAvailable===Math.floor(r.finalYarnMassKg*1000/r.netCopMassG),label+" mevcut kops sayısı uyuşmuyor.");
  check(r.requiredCopCount===Math.ceil(i.targetKg*1000/r.netCopMassG),label+" gerekli kops sayısı uyuşmuyor.");
 }
 check(close(free.sheathMassKg,included.sheathMassKg),"iki senaryonun fitil kaynaklı kütleleri farklı.");
 check(close(free.netCopMassG,included.netCopMassG),"iki senaryonun net kops kütleleri farklı.");
 let p=s.packageModel,ref=null,target=null;
 if(p!==null){
  if(!p||typeof p!=="object"||Array.isArray(p))throw new Error("CSV raporunda paket modeli geçersiz.");
  validateGeometry(p.referenceGeometry,"Referans paket"); validateGeometry(p.targetGeometry,"Hedef paket");
  for(const key of ["effectiveDensity","referenceVolumeCm3","targetVolumeCm3","estimatedNetCopMassG","referenceNetYarnMassG"])if(!validNumber(p[key])||p[key]<=0)throw new Error("CSV raporunda paket ölçüm alanı geçersiz: "+key+".");
  ref=p.referenceGeometry;target=p.targetGeometry;
  if(!close(p.estimatedNetCopMassG,s.results.elastaneIncluded.netCopMassG))throw new Error("CSV raporunda paket modeli ve net kops kütlesi uyuşmuyor.");
 }
 const row=[s.name,i.rovingCount,i.rovingUnit,i.rovingMassKg,i.fibreMix.map(f=>f.name+" "+f.percent+"%").join("; "),i.yarnCount,i.yarnUnit,i.elastanePercent,i.lossPercent,i.targetKg,...geometryFields(ref),p?.referenceNetYarnMassG??"",...geometryFields(target),p?.effectiveDensity??"",p?.referenceVolumeCm3??"",p?.targetVolumeCm3??"",p?.estimatedNetCopMassG??"",s.results.elastaneFree.finalYarnMassKg,s.results.elastaneFree.yarnLengthKm,s.results.elastaneIncluded.finalYarnMassKg,s.results.elastaneIncluded.yarnLengthKm,s.results.elastaneIncluded.elastaneMassKg,s.results.elastaneIncluded.netCopMassG,s.results.elastaneIncluded.copCountAvailable,s.results.elastaneIncluded.requiredCopCount,s.results.elastaneIncluded.targetDifferenceKg,s.results.elastaneIncluded.targetCanBeMet?"Evet":"Hayır"];
 if(row.length!==csvHeaders.length)throw new Error("CSV raporunda sütun sayısı tutarsız.");
 return row;
};
const validatedRows=scenarios=>{
 if(!Array.isArray(scenarios)||scenarios.length===0)throw new Error("CSV raporu için en az bir senaryo gereklidir.");
 if(scenarios.length>8)throw new Error("CSV raporu en fazla 8 senaryo içerebilir.");
 const rows=scenarios.map(scenarioRow);
 const names=scenarios.map(s=>s.name.trim().normalize("NFC").toLocaleLowerCase("tr-TR").normalize("NFC"));
 if(new Set(names).size!==names.length)throw new Error("CSV raporunda senaryo adları benzersiz olmalıdır.");
 if(rows.some(row=>row.length!==csvHeaders.length))throw new Error("CSV raporunda satır ve başlık sütunları eşleşmiyor.");
 return rows;
};
export function validateIntegratedScenarioReport(scenarios){
 const rows=validatedRows(scenarios);
 const measuredGeometryCount=scenarios.filter(s=>s.packageModel!==null).length;
 return Object.freeze({scenarioCount:rows.length,columnCount:csvHeaders.length,rowCount:rows.length+1,dataRowCount:rows.length,measuredGeometryCount,manualGeometryCount:rows.length-measuredGeometryCount});
}
export function createIntegratedScenarioCsv(scenarios){
 const rows=validatedRows(scenarios);
 return "\uFEFF"+[csvHeaders,...rows].map(row=>row.map(csvCell).join(";")).join("\r\n");
}
