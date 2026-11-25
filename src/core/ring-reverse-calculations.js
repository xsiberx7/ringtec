// Reverse calculations for Rieter RING ring-yarn engineering only.
import { positiveNumber, boundedNumber, integerNumber } from "./validators.js";
const pos=(v,n)=>positiveNumber(v,n);
const pct=(v,n)=>boundedNumber(v,0,100,n);
const whole=(v,n)=>{const x=integerNumber(v,n);if(x<=0)throw Error(n+" pozitif tam sayı olmalıdır.");return x;};

export function targetElastaneFromSheath(sheathTex,targetElastanePercent){
 const sheath=pos(sheathTex,"Kılıf tex"),share=pct(targetElastanePercent,"Hedef elastan yüzdesi");
 if(share<=0||share>=100)throw Error("Hedef elastan yüzdesi 0 ile 100 arasında olmalıdır.");
 const finalElastaneTex=sheath*share/(100-share);
 return {sheathTex:sheath,targetElastanePercent:share,finalElastaneTex,totalYarnTex:sheath+finalElastaneTex};
}
export function requiredUndraftedElastaneTex(sheathTex,targetElastanePercent,draftRatio){
 const r=targetElastaneFromSheath(sheathTex,targetElastanePercent),draft=pos(draftRatio,"Elastan çekim oranı");
 if(draft<=1)throw Error("Elastan çekim oranı 1'den büyük olmalıdır.");
 return {...r,draftRatio:draft,undraftedElastaneTex:r.finalElastaneTex*draft};
}
export function requiredDeliverySpeedForProduction({targetKgPerHour,yarnTex,spindleCount,efficiencyPercent=100}){
 const target=pos(targetKgPerHour,"Hedef üretim"),tex=pos(yarnTex,"İplik tex"),spindles=whole(spindleCount,"Aktif iğ sayısı"),eff=pct(efficiencyPercent,"Verim");
 if(eff===0)throw Error("Verim sıfır olamaz.");
 return {targetKgPerHour:target,yarnTex:tex,spindleCount:spindles,efficiencyPercent:eff,deliverySpeedMMin:target*1_000_000/(tex*spindles*60*eff/100)};
}
export function requiredSpindlesForProduction({targetKgPerHour,yarnTex,deliverySpeedMMin,efficiencyPercent=100}){
 const target=pos(targetKgPerHour,"Hedef üretim"),tex=pos(yarnTex,"İplik tex"),speed=pos(deliverySpeedMMin,"Çıkış hızı"),eff=pct(efficiencyPercent,"Verim");
 if(eff===0)throw Error("Verim sıfır olamaz.");
 const exactSpindles=target*1_000_000/(tex*speed*60*eff/100);
 return {exactSpindles,minimumWholeSpindles:Math.ceil(exactSpindles)};
}
export function productionForDuration(kgPerHour,durationHours){
 const rate=pos(kgPerHour,"Üretim kg/saat"),hours=pos(durationHours,"Süre saat");
 return {kgPerHour:rate,durationHours:hours,totalKg:rate*hours};
}
export function durationForTargetProduction(targetKg,kgPerHour){
 const target=pos(targetKg,"Hedef kg"),rate=pos(kgPerHour,"Üretim kg/saat");
 return {targetKg:target,kgPerHour:rate,durationHours:target/rate};
}
export function copCountForTargetMass(targetNetKg,netCopGrams){
 const target=pos(targetNetKg,"Hedef net kg"),net=pos(netCopGrams,"Net kop gram");
 const exactCount=target*1000/net;
 return {exactCount,requiredWholeCopCount:Math.ceil(exactCount)};
}
export function shiftEnergy(powerKw,runtimeHours){
 const power=pos(powerKw,"Güç kW"),hours=pos(runtimeHours,"Çalışma süresi saat");
 return {powerKw:power,runtimeHours:hours,energyKWh:power*hours};
}
