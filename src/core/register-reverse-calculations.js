// Typed engine definitions for validated Rieter RING reverse-production calculations.
import {
  targetElastaneFromSheath, requiredUndraftedElastaneTex,
  requiredDeliverySpeedForProduction, requiredSpindlesForProduction,
  productionForDuration, durationForTargetProduction,
  copCountForTargetMass, shiftEnergy
} from "./ring-reverse-calculations.js";

const DOMAIN="ring-spinning", VERSION="1.0.0";
const SOURCE="RINGTEX reverse-calculation definitions mapped to the existing validated helper functions. Machine applicability and feasible operating limits must be checked against the exact Rieter RING model documentation.";
const ASSUMPTIONS=Object.freeze([
 "Reverse solutions solve the stated mathematical relationship only.",
 "Efficiency is an explicit scenario input; omitted efficiency defaults to 100% as in the existing helper.",
 "Required spindle and cop counts are rounded upward to whole units.",
 "No machine-specific maximum speed, spindle count, production limit or elastane setting is inferred."
]);
const n=(name,min=Number.MIN_VALUE,extra={})=>({name,type:"number",min,...extra});
const optionalEfficiency={name:"efficiencyPercent",type:"number",min:0,max:100,required:false};
const make=(id,label,inputs,unit,formula,calculate)=>({id,label,domain:DOMAIN,version:VERSION,source:SOURCE,assumptions:ASSUMPTIONS,inputs,outputUnit:unit,formula,calculate});

export function createReverseCalculationDefinitions(){
 return [
  make("ring.reverse.final-elastane-tex","Hedef elastan oranından final elastan tex",[n("sheathTex"),n("targetElastanePercent",0,{max:100})],"tex","Final elastan tex = kılıf tex × hedef elastan oranı / (100 − hedef elastan oranı)",({sheathTex,targetElastanePercent})=>targetElastaneFromSheath(sheathTex,targetElastanePercent).finalElastaneTex),
  make("ring.reverse.undrafted-elastane-tex","Çekim öncesi gerekli elastan tex",[n("sheathTex"),n("targetElastanePercent",0,{max:100}),n("draftRatio",1)],"tex","Beslenen elastan tex = final elastan tex × çekim oranı",({sheathTex,targetElastanePercent,draftRatio})=>requiredUndraftedElastaneTex(sheathTex,targetElastanePercent,draftRatio).undraftedElastaneTex),
  make("ring.reverse.required-delivery-speed","Hedef üretim için gerekli çıkış hızı",[n("targetKgPerHour"),n("yarnTex"),n("spindleCount",1,{integer:true}),optionalEfficiency],"m/min","Gerekli çıkış m/min = hedef kg/h × 1.000.000 / (tex × iğ × 60 × verim)",(input)=>requiredDeliverySpeedForProduction({...input,efficiencyPercent:input.efficiencyPercent??100}).deliverySpeedMMin),
  make("ring.reverse.required-spindles","Hedef üretim için gerekli tam iğ sayısı",[n("targetKgPerHour"),n("yarnTex"),n("deliverySpeedMMin"),optionalEfficiency],"spindle","Gerekli iğ = yukarı yuvarla(hedef kg/h × 1.000.000 / (tex × çıkış m/min × 60 × verim))",(input)=>requiredSpindlesForProduction({...input,efficiencyPercent:input.efficiencyPercent??100}).minimumWholeSpindles),
  make("ring.reverse.production-for-duration","Süreye göre üretim miktarı",[n("kgPerHour"),n("durationHours")],"kg","Toplam kg = üretim kg/h × süre saat",({kgPerHour,durationHours})=>productionForDuration(kgPerHour,durationHours).totalKg),
  make("ring.reverse.duration-for-target","Hedef üretim için gerekli süre",[n("targetKg"),n("kgPerHour")],"h","Gerekli süre saat = hedef kg / üretim kg/h",({targetKg,kgPerHour})=>durationForTargetProduction(targetKg,kgPerHour).durationHours),
  make("ring.reverse.cop-count","Hedef net kütle için gerekli kop adedi",[n("targetNetKg"),n("netCopGrams")],"cop","Kop adedi = yukarı yuvarla(hedef net kg × 1000 / net kop gram)",({targetNetKg,netCopGrams})=>copCountForTargetMass(targetNetKg,netCopGrams).requiredWholeCopCount),
  make("ring.reverse.shift-energy","Vardiya enerji tüketimi",[n("powerKw"),n("runtimeHours")],"kWh","Enerji kWh = güç kW × çalışma süresi saat",({powerKw,runtimeHours})=>shiftEnergy(powerKw,runtimeHours).energyKWh)
 ];
}
