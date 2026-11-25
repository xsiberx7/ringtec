export function parseLocalizedNumber(value,label){
 const s=String(value??"").trim().replace(",",".");if(!s)throw Error(label+" alanı zorunludur.");
 const n=Number(s);if(!Number.isFinite(n))throw Error(label+" geçerli bir sayı olmalıdır.");return n;
}
export function formatDuration(minutes){
 if(!Number.isFinite(minutes)||minutes<0)throw Error("Süre geçerli değil.");
 const n=Math.round(minutes),d=Math.floor(n/1440),h=Math.floor(n%1440/60),m=n%60,p=[];
 if(d)p.push(d+" gün");if(h||d)p.push(h+" saat");p.push(m+" dakika");return p.join(" ");
}
export function calculateRovingRuntime(engine,raw){
 const rovingTex=engine.run("ring.roving.count-to-tex",{value:parseLocalizedNumber(raw.rovingCount,"Fitil numarası"),unit:raw.rovingUnit}).value;
 const outputYarnTex=engine.run("ring.count.to-tex",{value:parseLocalizedNumber(raw.yarnCount,"Çıkış iplik numarası"),unit:raw.yarnUnit}).value;
 const process={rovingTex,outputYarnTex,spindleRpm:parseLocalizedNumber(raw.spindleRpm,"İğ devri"),twistTpm:parseLocalizedNumber(raw.twistTpm,"Büküm TPM")};
 const machineSpindleCount=parseLocalizedNumber(raw.machineSpindleCount,"Makine iğ sayısı"),activeSpindleCount=parseLocalizedNumber(raw.activeSpindleCount,"Aktif iğ sayısı");
 if(!Number.isInteger(machineSpindleCount)||!Number.isInteger(activeSpindleCount))throw Error("Makine ve aktif iğ sayıları tam sayı olmalıdır.");
 let netRovingGrams,packageLengthM,runtimeMinutes;
 if(raw.remainingMode==="remaining"){
  netRovingGrams=parseLocalizedNumber(raw.remainingNetRovingGrams,"Kalan net fitil ağırlığı");
  packageLengthM=engine.run("ring.roving.package-length",{grossBobbinGrams:netRovingGrams,cardboardTubeTareGrams:0,rovingTex}).value;
  runtimeMinutes=engine.run("ring.roving.remaining-runtime",{remainingNetRovingGrams:netRovingGrams,...process}).value;
 }else{
  const grossBobbinGrams=parseLocalizedNumber(raw.grossBobbinGrams,"Dolu bobin ağırlığı"),cardboardTubeTareGrams=parseLocalizedNumber(raw.cardboardTubeTareGrams,"Boş masura darası");
  netRovingGrams=engine.run("ring.package.net-cop-weight",{grossBobbinGrams,cardboardTubeTareGrams}).value;
  packageLengthM=engine.run("ring.roving.package-length",{grossBobbinGrams,cardboardTubeTareGrams,rovingTex}).value;
  runtimeMinutes=engine.run("ring.roving.package-runtime",{grossBobbinGrams,cardboardTubeTareGrams,...process}).value;
 }
 const feedSpeedMPerMin=engine.run("ring.roving.feed-speed-from-spindle",process).value;
 const machineConsumptionKgPerHour=engine.run("ring.roving.machine-consumption",{...process,machineSpindleCount,activeSpindleCount}).value;
 return Object.freeze({rovingTex,outputYarnTex,totalDraft:rovingTex/outputYarnTex,netRovingGrams,packageLengthM,feedSpeedMPerMin,runtimeMinutes,machineConsumptionKgPerHour,estimatedEndAt:new Date(Date.now()+runtimeMinutes*60000)});
}