export function parseLocalizedNumber(value,label){
 const s=String(value??"").trim().replace(",",".");if(!s)throw Error(label+" alanı zorunludur.");
 const n=Number(s);if(!Number.isFinite(n))throw Error(label+" geçerli bir sayı olmalıdır.");return n;
}
export function formatDuration(minutes){
 if(!Number.isFinite(minutes)||minutes<0)throw Error("Süre geçerli değil.");
 const n=Math.round(minutes),d=Math.floor(n/1440),h=Math.floor(n%1440/60),m=n%60,p=[];
 if(d)p.push(d+" gün");if(h||d)p.push(h+" saat");p.push(m+" dakika");return p.join(" ");
}
import { validateSpindleCounts } from "./input-validation.js";
import { calculateSpindleSpeedProfile } from "../core/spindle-speed-profile.js";

export function calculateRovingRuntime(engine,raw){
 const rovingTex=engine.run("ring.roving.count-to-tex",{value:parseLocalizedNumber(raw.rovingCount,"Fitil numarası"),unit:raw.rovingUnit}).value;
 const outputYarnTex=engine.run("ring.count.to-tex",{value:parseLocalizedNumber(raw.yarnCount,"Çıkış iplik numarası"),unit:raw.yarnUnit}).value;
 const process={rovingTex,outputYarnTex,spindleRpm:parseLocalizedNumber(raw.spindleRpm,"İğ devri"),twistTpm:parseLocalizedNumber(raw.twistTpm,"Büküm TPM")};
 const spindleProfile=calculateSpindleSpeedProfile(raw,process.spindleRpm);
 if(spindleProfile)process.spindleRpm=spindleProfile.averageSpindleRpm;
 const machineSpindleCount=parseLocalizedNumber(raw.machineSpindleCount,"Makine iğ sayısı"),activeSpindleCount=parseLocalizedNumber(raw.activeSpindleCount,"Aktif iğ sayısı");
 validateSpindleCounts(machineSpindleCount,activeSpindleCount);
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
 return Object.freeze({rovingTex,outputYarnTex,totalDraft:rovingTex/outputYarnTex,netRovingGrams,packageLengthM,feedSpeedMPerMin,runtimeMinutes,machineConsumptionKgPerHour,spindleProfile,estimatedEndAt:new Date(Date.now()+runtimeMinutes*60000)});
}

export function calculateRovingRuntimeMeasurementUncertainty(engine, raw) {
 const keys=[
  ["rovingCount","Fitil numarası"],
  ["yarnCount","Çıkış iplik numarası"],
  ["spindleRpm","İğ devri"],
  ["twistTpm","Büküm"]
 ];
 const massKey=raw.remainingMode==="remaining"?"remainingNetRovingGrams":"grossBobbinGrams";
 keys.push([massKey,massKey==="grossBobbinGrams"?"Brüt bobin ağırlığı":"Kalan net fitil ağırlığı"]);
 if(raw.remainingMode!=="remaining")keys.push(["cardboardTubeTareGrams","Boş masura darası"]);
 const units={rovingCount:raw.rovingUnit,yarnCount:raw.yarnUnit,spindleRpm:"RPM",twistTpm:"TPM",grossBobbinGrams:"g",cardboardTubeTareGrams:"g",remainingNetRovingGrams:"g"};
 const inputs=[];
 for(const [key,label] of keys){
  const source=String(raw["measurements_"+key]??"").trim();
  if(!source)continue;
  const tokens=source.split(";");
  if(tokens.length<2||tokens.some(token=>!token.trim()))throw new Error(label+" ölçüm serisi en az iki noktalı virgülle ayrılmış ölçüm içermelidir.");
  const values=tokens.map((token,index)=>{
   const value=parseLocalizedNumber(token.trim(),label+" ölçüm "+(index+1));
   if(value<=0)throw new Error(label+" ölçümleri sıfırdan büyük olmalıdır.");
   return value;
  });
  const mean=values.reduce((sum,value)=>sum+value,0)/values.length;
  const sampleStandardDeviation=Math.sqrt(values.reduce((sum,value)=>sum+(value-mean)**2,0)/(values.length-1));
  inputs.push(Object.freeze({key,label,unit:units[key],count:values.length,mean,sampleStandardDeviation}));
 }
 if(!inputs.length)throw new Error("Fitil belirsizlik analizi için en az bir tekrarlı ölçüm serisi girilmelidir.");
 const nominalResult=calculateRovingRuntime(engine,raw);
 const outputKeys=["totalDraft","feedSpeedMPerMin","runtimeMinutes","machineConsumptionKgPerHour","packageLengthM"];
 const nominal=Object.fromEntries(outputKeys.map(key=>[key,nominalResult[key]]));
 const relativeStepFactors=Object.freeze([1e-3,3e-4,1e-4,3e-5,1e-5]);
 const derivativeMap=Object.fromEntries(outputKeys.map(key=>[key,[]]));
 const inputEffects=inputs.map(input=>{
  const outputEffects={};
  for(const outputKey of outputKeys){
   const steps=relativeStepFactors.map(factor=>{
    const base=parseLocalizedNumber(raw[input.key],input.label);
    const step=Math.max(Math.abs(base)*factor,1e-8);
    const lowInput=base-step;
    const useCentralDifference=lowInput>0;
    const low=useCentralDifference?calculateRovingRuntime(engine,{...raw,[input.key]:String(lowInput)})[outputKey]:nominal[outputKey];
    const high=calculateRovingRuntime(engine,{...raw,[input.key]:String(base+step)})[outputKey];
    const derivative=(high-low)/(useCentralDifference?2*step:step);
    if(!Number.isFinite(derivative))throw new Error("Fitil belirsizlik analizi sonlu türev üretemedi.");
    return Object.freeze({relativeStepFactor:factor,derivative});
   });
   const changes=steps.slice(1).map((item,index)=>{
    const previous=steps[index].derivative,denominator=Math.max(Math.abs(previous),Math.abs(item.derivative));
    return denominator===0?0:Math.abs(item.derivative-previous)/denominator*100;
   });
   const maxAdjacentChangePercent=Math.max(...changes);
   const derivative=steps[steps.length-1].derivative;
   derivativeMap[outputKey].push(derivative);
   outputEffects[outputKey]=Object.freeze({derivative,standardContribution:derivative*input.sampleStandardDeviation,maxAdjacentChangePercent,relativeStepFactors:steps});
  }
  return Object.freeze({key:input.key,outputEffects:Object.freeze(outputEffects)});
 });
 const outputs={};
 const derivativeStability={};
 for(const key of outputKeys){
  const variance=inputs.reduce((sum,input,index)=>sum+(derivativeMap[key][index]*input.sampleStandardDeviation)**2,0);
  const combinedStandardUncertainty=Math.sqrt(variance);
  outputs[key]=Object.freeze({nominal:nominal[key],combinedStandardUncertainty,relativePercent:nominal[key]===0?null:combinedStandardUncertainty/Math.abs(nominal[key])*100,contributingInputCount:inputs.length});
  const allChanges=inputEffects.map(item=>item.outputEffects[key].maxAdjacentChangePercent);
  derivativeStability[key]=Object.freeze({maxAdjacentChangePercent:Math.max(...allChanges),relativeStepFactors});
 }
 return Object.freeze({method:"FIRST_ORDER_RSS_INDEPENDENT",inputs:Object.freeze(inputs),inputEffects:Object.freeze(inputEffects),outputs:Object.freeze(outputs),derivativeStability:Object.freeze(derivativeStability)});
}
