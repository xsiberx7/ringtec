// One-off machine-independent production time-loss scenario; no live records are stored.
const positive=(value,label)=>{const n=Number(String(value??"").trim().replace(",","."));if(!Number.isFinite(n)||n<=0)throw new Error(label+" sıfırdan büyük, sonlu bir sayı olmalıdır.");return n;};
const nonNegative=(value,label)=>{const text=String(value??"").trim();if(!text)throw new Error(label+" boş bırakılamaz; uygulanmıyorsa 0 girin.");const n=Number(text.replace(",","."));if(!Number.isFinite(n)||n<0)throw new Error(label+" sıfır veya pozitif, sonlu bir sayı olmalıdır.");return n;};
const LOSS_CATEGORIES=Object.freeze([["endBreakMinutes","İplik kopuşu bekleme süresi (ekleme hariç)"],["piecingMinutes","Ekleme / yeniden başlatma"],["doffingMinutes","Takım çıkarma"],["cleaningMinutes","Temizlik ve bakım arası"],["otherStoppageMinutes","Diğer duruşlar"]]);
export function calculateProductionTimeLossScenario(input){
 const plannedHours=positive(input.plannedHours,"Planlanan süre"),theoreticalKgPerHour=positive(input.theoreticalKgPerHour,"Teorik üretim hızı");
 const plannedMinutes=plannedHours*60;if(!Number.isFinite(plannedMinutes))throw new Error("Planlanan süre hesaplanabilir aralığın dışında.");
 const categories=LOSS_CATEGORIES.map(([key,label])=>Object.freeze({key,label,minutes:nonNegative(input[key]??0,label)}));
 const totalDowntimeMinutes=categories.reduce((sum,item)=>sum+item.minutes,0);
 if(!Number.isFinite(totalDowntimeMinutes)||totalDowntimeMinutes>plannedMinutes)throw new Error("Toplam duruş süresi planlanan süreyi aşamaz.");
 const operatingMinutes=plannedMinutes-totalDowntimeMinutes,availabilityPercent=operatingMinutes/plannedMinutes*100;
 const theoreticalPlannedKg=theoreticalKgPerHour*plannedHours,downtimeProductionLossKg=theoreticalKgPerHour*totalDowntimeMinutes/60,theoreticalOperatingKg=theoreticalKgPerHour*operatingMinutes/60;
 const closureDifferenceKg=theoreticalPlannedKg-downtimeProductionLossKg-theoreticalOperatingKg;
 if(![availabilityPercent,theoreticalPlannedKg,downtimeProductionLossKg,theoreticalOperatingKg,closureDifferenceKg].every(Number.isFinite))throw new Error("Zaman kaybı sonucu sayısal aralığın dışında.");
 return Object.freeze({plannedHours,plannedMinutes,theoreticalKgPerHour,categories:Object.freeze(categories),totalDowntimeMinutes,operatingMinutes,availabilityPercent,theoreticalPlannedKg,downtimeProductionLossKg,theoreticalOperatingKg,closureDifferenceKg,scope:"ONE_OFF_SCENARIO_ONLY"});
}
