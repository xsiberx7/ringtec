const fmt = v => new Intl.NumberFormat("tr-TR",{maximumFractionDigits:4}).format(v);
const read = v => Number(String(v??"").trim().replace(",","."));
const units=["tex","dtex","nm","ne"];
export function calculateYarnTargetPlan(engine,raw){
 const requiredKeys=["targetCount","rovingCount","twistTpm","spindleRpm","machineSpindleCount","activeSpindleCount","efficiencyPercent"];
 for(const key of requiredKeys){const v=read(raw[key]);if(!Number.isFinite(v)||v<=0)throw new Error("Zorunlu sayısal alanlar sıfırdan büyük ve geçerli olmalıdır.");}
 const frontPair=["frontDiameterMm","frontRpm"];const frontPresent=frontPair.filter(k=>String(raw[k]??"").trim()!=="").length;if(frontPresent!==0&&frontPresent!==2)throw new Error("Ön silindir referansı için çap ve devir birlikte girilmelidir.");
 const targetTex=engine.run("ring.count.to-tex",{value:read(raw.targetCount),unit:raw.targetUnit}).value;
 const rovingTex=engine.run("ring.count.to-tex",{value:read(raw.rovingCount),unit:raw.rovingUnit}).value;
 const totalDraft=engine.run("ring.draft.from-linear-density",{inputTex:rovingTex,outputTex:targetTex}).value;
 const delivery=engine.run("ring.delivery.from-twist",{spindleRpm:read(raw.spindleRpm),twistTpm:read(raw.twistTpm)}).value;
 const production=engine.run("ring.production.target-plan.theoretical-kg-per-hour",{machineSpindleCount:read(raw.machineSpindleCount),activeSpindleCount:read(raw.activeSpindleCount),yarnTex:targetTex,spindleRpm:read(raw.spindleRpm),twistTpm:read(raw.twistTpm),fullCopNetGrams:1,targetNetKg:1,currentNetKg:0,efficiencyPercent:100,wastePercent:0}).value;
 const speed=(raw.frontDiameterMm&&raw.frontRpm)?engine.run("ring.roller.surface-speed",{diameterMm:read(raw.frontDiameterMm),rpm:read(raw.frontRpm)}).value:null;
 if(read(raw.activeSpindleCount)>read(raw.machineSpindleCount))throw new Error("Aktif iğ sayısı toplam iğ sayısını aşamaz.");
 if(read(raw.efficiencyPercent)<=0||read(raw.efficiencyPercent)>100)throw new Error("Verim %0 ile %100 arasında, sıfırdan büyük olmalıdır.");
 const scenario=production*read(raw.efficiencyPercent)/100;
 const zoneKeys=["frontZoneDiameterMm","frontZoneRpm","middleZoneDiameterMm","middleZoneRpm","backZoneDiameterMm","backZoneRpm"];
 const zonePresent=zoneKeys.filter(k=>String(raw[k]??"").trim()!=="").length;
 if(zonePresent!==0&&zonePresent!==zoneKeys.length)throw new Error("Silindir karşılaştırması için tüm altı alan girilmeli veya boş bırakılmalıdır.");
 let zone=null,breakDraft=null,mainDraft=null,rollerDraftDifferencePercent=null;
 if(zonePresent===zoneKeys.length){for(const key of zoneKeys){const v=read(raw[key]);if(!Number.isFinite(v)||v<=0)throw new Error("Silindir çapları ve devirleri sıfırdan büyük olmalıdır.");}const z={frontRollerDiameterMm:read(raw.frontZoneDiameterMm),frontRollerRpm:read(raw.frontZoneRpm),middleRollerDiameterMm:read(raw.middleZoneDiameterMm),middleRollerRpm:read(raw.middleZoneRpm),backRollerDiameterMm:read(raw.backZoneDiameterMm),backRollerRpm:read(raw.backZoneRpm)};zone=engine.run("ring.draft.total-from-three-roller-speeds",z).value;breakDraft=engine.run("ring.draft.break-from-roller-speeds",z).value;mainDraft=engine.run("ring.draft.main-from-roller-speeds",z).value;rollerDraftDifferencePercent=engine.run("ring.draft.roller-vs-linear-density-difference",{inputTex:rovingTex,outputTex:targetTex,frontRollerDiameterMm:z.frontRollerDiameterMm,frontRollerRpm:z.frontRollerRpm,backRollerDiameterMm:z.backRollerDiameterMm,backRollerRpm:z.backRollerRpm}).value;}
 const values={targetTex,rovingTex,totalDraft,deliverySpeedMMin:delivery,theoreticalKgPerHour:production,scenarioKgPerHour:scenario,frontSurfaceSpeedMPerMin:speed,rollerDraft:zone,breakDraft,mainDraft,rollerDraftDifferencePercent};
 return Object.freeze(values);
}
export function renderYarnTargetPlannerScreen(engine,app){
 app.innerHTML=`
 <section class="panel"><div class="panel-heading"><div><p class="eyebrow">RIETER RING · BİRLEŞİK PLANLAMA</p><h2>Hedef iplik numarası oluşturma</h2></div><span class="pill">Teorik hesap</span></div>
 <p class="intro">Hedef iplik numarası, fitil numarası, çekim, büküm, iğ devri ve üretim senaryosunu aynı ekranda ilişkilendirir. Girdiler sizin değerlerinizdir.</p>
 <form id="yarn-target-form" novalidate>
 <fieldset><legend>1. Hedef iplik ve fitil</legend><div class="grid">
 <label>Hedef iplik numarası<div class="pair"><input name="targetCount" inputmode="decimal" required><select name="targetUnit"><option value="ne">Ne</option><option value="nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></div></label>
 <label>Fitil numarası<div class="pair"><input name="rovingCount" inputmode="decimal" required><select name="rovingUnit"><option value="tex">tex</option><option value="dtex">dtex</option><option value="nm">Nm</option><option value="ne">Ne</option></select></div></label>
 <label>Fitil bükümü (isteğe bağlı, TPM)<input name="rovingTwistTpm" inputmode="decimal" placeholder="Bilinen fitil bükümü"></label>
 </div><p class="hint">Fitil bükümü bilgi alanıdır; çekim/numara formülünde doğrudan kullanılmaz. Özlü iplikte hedef numara kılıf bileşenine aitse, kılıf tex değerini hedef olarak girin.</p></fieldset>
 <fieldset><legend>2. İplik bükümü ve iğ devri</legend><div class="grid">
 <label>Hedef büküm (TPM)<input name="twistTpm" inputmode="decimal" required></label><label>İğ devri (RPM)<input name="spindleRpm" inputmode="decimal" required></label>
 </div></fieldset>
 <fieldset><legend>3. Makine kapasite senaryosu</legend><div class="grid">
 <label>Toplam iğ sayısı<input name="machineSpindleCount" type="number" min="1" step="1" required></label><label>Aktif iğ sayısı<input name="activeSpindleCount" type="number" min="1" step="1" required></label><label>Verim senaryosu (%)<input name="efficiencyPercent" inputmode="decimal" value="85" required></label>
 </div></fieldset>
 <fieldset><legend>4. İsteğe bağlı ön silindir referansı</legend><div class="grid"><label>Ön silindir çapı (mm)<input name="frontDiameterMm" inputmode="decimal" placeholder="Boş bırakılabilir"></label><label>Ön silindir devri (RPM)<input name="frontRpm" inputmode="decimal" placeholder="Boş bırakılabilir"></label></div><p class="hint">Bu iki alan yalnızca çevresel hız hesabı için birlikte girilmelidir; çekim bölgesi/dişli ayarı çıkarsamaz.</p></fieldset>
 <fieldset><legend>5. İsteğe bağlı üç silindir çekim karşılaştırması</legend><div class="grid">
 <label>Ön çap (mm)<input name="frontZoneDiameterMm" inputmode="decimal"></label><label>Ön RPM<input name="frontZoneRpm" inputmode="decimal"></label>
 <label>Orta çap (mm)<input name="middleZoneDiameterMm" inputmode="decimal"></label><label>Orta RPM<input name="middleZoneRpm" inputmode="decimal"></label>
 <label>Arka çap (mm)<input name="backZoneDiameterMm" inputmode="decimal"></label><label>Arka RPM<input name="backZoneRpm" inputmode="decimal"></label></div><p class="hint">Altı alanın tamamı girilmelidir. Yalnız üç silindirli teorik düzen için.</p></fieldset>
 <button class="primary" type="submit">Hedef iplik planını hesapla</button><p id="yarn-target-error" class="error" role="alert" hidden></p></form>
 <section id="yarn-target-result" class="results" aria-live="polite" hidden></section>
 <p class="disclaimer">Sonuçlar teorik ilişkilerdir. Hesaplanan çekim hedefi, doğrudan makineye uygulanacak ayar anlamına gelmez. Silindir çapı/devir, makine konfigürasyonu, büküm, iğ devri ve limitler modelin teknik dokümanıyla doğrulanmalıdır. Makineye özgü dişli, apron ayarı, traveller seçimi veya hız limiti önerilmez.</p></section>`;
 const form=app.querySelector("#yarn-target-form"),err=app.querySelector("#yarn-target-error"),out=app.querySelector("#yarn-target-result");
 form.addEventListener("submit",e=>{e.preventDefault();err.hidden=true;out.hidden=true;try{const raw=Object.fromEntries(new FormData(form).entries());const result=calculateYarnTargetPlan(engine,raw);const hasSpeed=raw.frontDiameterMm.trim()&&raw.frontRpm.trim();const speed=hasSpeed?result.frontSurfaceSpeedMPerMin:null;
 out.innerHTML=`<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Hedef iplik referans değerleri</h3></div><span class="pill">Teorik</span></div><div class="results-grid">
 <article class="metric featured"><span>Hedef iplik doğrusal yoğunluğu</span><strong>${fmt(result.targetTex)} tex</strong></article><article class="metric"><span>Fitil doğrusal yoğunluğu</span><strong>${fmt(result.rovingTex)} tex</strong></article><article class="metric"><span>Gerekli toplam çekim</span><strong>${fmt(result.totalDraft)} kat</strong></article><article class="metric"><span>Büküm ve iğ devrinden çıkış</span><strong>${fmt(result.deliverySpeedMMin)} m/dak</strong></article><article class="metric"><span>Teorik üretim</span><strong>${fmt(result.theoreticalKgPerHour)} kg/saat</strong></article><article class="metric"><span>Verim senaryolu üretim</span><strong>${fmt(result.scenarioKgPerHour)} kg/saat</strong></article>${hasSpeed?`<article class="metric"><span>Ön silindir çevresel hız referansı</span><strong>${fmt(speed)} m/dak</strong></article>`:''}</div><p class="hint">Çekim = fitil tex / hedef iplik tex. Çıkış = iğ RPM / büküm TPM. Verim yalnızca üretim senaryosuna uygulanmıştır.</p>${result.rollerDraft!==null?`<div class="results-grid"><article class="metric"><span>Silindir hızlarından toplam çekim</span><strong>${fmt(result.breakDraft)} kat</strong></article><article class="metric"><span>Ana çekim</span><strong>${fmt(result.mainDraft)} kat</strong></article><article class="metric"><span>Silindir toplam çekimi</span><strong>${fmt(result.rollerDraft)} kat</strong></article><article class="metric"><span>Silindir / numara çekim farkı</span><strong>${fmt(result.rollerDraftDifferencePercent)} %</strong></article></div><p class="hint">Fark varsa ölçüm, birim ve silindir konfigürasyonu kontrol edilmelidir.</p>`:""}`;out.hidden=false;}catch(e){err.textContent=e instanceof Error?e.message:"Hesaplama yapılamadı.";err.hidden=false;}});
}
