// Reverse calculations for Rieter RING ring-yarn engineering only.
import { positiveNumber, boundedNumber, integerNumber } from "./validators.js";
const pos=(v,n)=>positiveNumber(v,n);
const pct=(v,n)=>boundedNumber(v,0,100,n);
const whole=(v,n)=>{const x=integerNumber(v,n);if(x<=0)throw Error(n+" pozitif tam sayı olmalıdır.");return x;};
const finiteResult=(v,n)=>{if(!Number.isFinite(v))throw Error(n+" sonucu sonlu olmalıdır.");return v;};
const positiveResult=(v,n)=>{if(!Number.isFinite(v)||v<=0)throw Error(n+" sonucu sonlu ve sıfırdan büyük olmalıdır.");return v;};
const safeWholeResult=(v,n)=>{const rounded=Math.ceil(positiveResult(v,n));if(!Number.isSafeInteger(rounded))throw Error(n+" güvenli tam sayı aralığını aşıyor.");return rounded;};

export function targetElastaneFromSheath(sheathTex,targetElastanePercent){
 const sheath=pos(sheathTex,"Kılıf tex"),share=pct(targetElastanePercent,"Hedef elastan yüzdesi");
 if(share<=0||share>=100)throw Error("Hedef elastan yüzdesi 0 ile 100 arasında olmalıdır.");
 const finalElastaneTex=sheath*share/(100-share);
 return {sheathTex:sheath,targetElastanePercent:share,finalElastaneTex,totalYarnTex:sheath+finalElastaneTex};
}
export function requiredUndraftedElastaneTex(sheathTex,targetElastanePercent,draftRatio){
 const r=targetElastaneFromSheath(sheathTex,targetElastanePercent),draft=pos(draftRatio,"Elastan çekim oranı");
 if(draft<=1)throw Error("Elastan çekim oranı 1'den büyük olmalıdır.");
 return {...r,draftRatio:draft,undraftedElastaneTex:positiveResult(r.finalElastaneTex*draft,"Çekim öncesi elastan tex")};
}
export function requiredDeliverySpeedForProduction({targetKgPerHour,yarnTex,spindleCount,efficiencyPercent=100}){
 const target=pos(targetKgPerHour,"Hedef üretim"),tex=pos(yarnTex,"İplik tex"),spindles=whole(spindleCount,"Aktif iğ sayısı"),eff=pct(efficiencyPercent,"Verim");
 if(eff===0)throw Error("Verim sıfır olamaz.");
 const deliverySpeedMMin=positiveResult(target*1_000_000/(tex*spindles*60*eff/100),"Gerekli çıkış hızı");\n return {targetKgPerHour:target,yarnTex:tex,spindleCount:spindles,efficiencyPercent:eff,deliverySpeedMMin};
}
export function requiredSpindlesForProduction({targetKgPerHour,yarnTex,deliverySpeedMMin,efficiencyPercent=100}){
 const target=pos(targetKgPerHour,"Hedef üretim"),tex=pos(yarnTex,"İplik tex"),speed=pos(deliverySpeedMMin,"Çıkış hızı"),eff=pct(efficiencyPercent,"Verim");
 if(eff===0)throw Error("Verim sıfır olamaz.");
 const exactSpindles=target*1_000_000/(tex*speed*60*eff/100);
 return {exactSpindles,minimumWholeSpindles:Math.ceil(exactSpindles)};
}
export function productionForDuration(kgPerHour,durationHours){
 const rate=pos(kgPerHour,"Üretim kg/saat"),hours=pos(durationHours,"Süre saat");
 return {kgPerHour:rate,durationHours:hours,totalKg:positiveResult(rate*hours,"Toplam üretim kg")};
}
export function durationForTargetProduction(targetKg,kgPerHour){
 const target=pos(targetKg,"Hedef kg"),rate=pos(kgPerHour,"Üretim kg/saat");
 return {targetKg:target,kgPerHour:rate,durationHours:positiveResult(target/rate,"Gerekli süre saat")};
}
export function copCountForTargetMass(targetNetKg,netCopGrams){
 const target=pos(targetNetKg,"Hedef net kg"),net=pos(netCopGrams,"Net kop gram");
 const exactCount=target*1000/net;
 return {exactCount,requiredWholeCopCount:Math.ceil(exactCount)};
}
