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
export function twistConversions(tpm){tpm=positive(tpm,"TPM");return {tpm,tpi:tpm/39.3701};}
export function twistCoefficient(tex,tpm){
 tex=positive(tex,"Tex");tpm=positive(tpm,"TPM");
 const alphaMetric=tpm*Math.sqrt(tex)/1000;
 const ne=590.5/tex, tpi=tpm/39.3701, alphaEnglish=tpi/Math.sqrt(ne);
 return {alphaMetric,alphaEnglish,conventionNote:"Values use stated conventions; verify the coefficient convention against the cited ring-yarn technical source."};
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
