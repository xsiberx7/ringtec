const nf=new Intl.NumberFormat("tr-TR",{maximumFractionDigits:5}),fmt=v=>nf.format(v),read=v=>Number(String(v).trim().replace(",","."));
export function renderBalloonGeometryScreen(engine,app){app.innerHTML=`
<section class="panel">
<div class="panel-heading"><div><p class="eyebrow">RIETER RING · BALON GEOMETRİSİ</p><h2>Balon geometrisi ve referans hız</h2></div><span class="pill">İdeal geometrik model</span></div>
<p class="intro">Maksimum balon çapı, balon yüksekliği ve iğ devrinden ideal konik zarfın geometrik değerlerini hesaplayın.</p>
<form id="balloon-geometry-form" novalidate><fieldset><legend>Balon geometrisi ve iğ devri</legend><div class="grid">
<label>Maksimum balon çapı (mm)<input name="maxDiameterMm" inputmode="decimal" placeholder="Ölçüm / teknik doküman" required></label>
<label>Balon yüksekliği (mm)<input name="heightMm" inputmode="decimal" placeholder="Ölçüm / teknik doküman" required></label>
<label>İğ devri (dev/dak · RPM)<input name="spindleRpm" inputmode="decimal" placeholder="Girilen iğ devri" required></label>
</div><p class="hint">Çap ve yükseklik kullanıcı ölçümü veya doğrulanmış doküman değerleri olmalıdır. Varsayılan Rieter ölçüsü kullanılmaz.</p></fieldset>
<button class="primary" type="submit">Balon geometrisini hesapla</button><p id="balloon-geometry-error" class="error" role="alert" hidden></p></form>
<section id="balloon-geometry-result" class="results" aria-live="polite" hidden></section>
<p class="disclaimer">Balon zarfı ideal dik dairesel koni olarak yaklaştırılır. Eğik uzunluk gerçek iplik yolunun uzunluğu değildir; alan ve hacim yalnızca geometrik zarf değerleridir. Çevresel hız maksimum çap sınırındaki teorik referanstır; gerçek iplik/kopça hızı, balon profili, gerilim, kuvvet, sürtünme veya kararlılık hesaplanmaz. Makine ayarı ya da çalışma limiti önerilmez.</p>
</section>`;
const form=app.querySelector("#balloon-geometry-form"),error=app.querySelector("#balloon-geometry-error"),out=app.querySelector("#balloon-geometry-result");
form.addEventListener("submit",event=>{event.preventDefault();error.hidden=true;out.hidden=true;try{const raw=Object.fromEntries(new FormData(form).entries()),v=Object.fromEntries(Object.entries(raw).map(([k,x])=>[k,read(x)])),run=(id,input)=>engine.run(id,input).value,g={maxDiameterMm:v.maxDiameterMm,heightMm:v.heightMm};
const ratio=run("ring.balloon.diameter-height-ratio",g),slant=run("ring.balloon.conical-envelope-slant-length",g),area=run("ring.balloon.conical-envelope-lateral-area",g),volume=run("ring.balloon.conical-envelope-volume",g),circ=run("ring.balloon.maximum-diameter-circumference",{maxDiameterMm:v.maxDiameterMm}),speed=run("ring.balloon.boundary-peripheral-speed",{maxDiameterMm:v.maxDiameterMm,spindleRpm:v.spindleRpm});
out.innerHTML=`<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>İdeal balon zarfı</h3></div><span class="pill">Konik yaklaşım</span></div>
<div class="results-grid"><article class="metric featured"><span>Maksimum çap sınırında referans çevresel hız</span><strong>${fmt(speed)} m/dak</strong><small>Gerçek iplik veya kopça hızı değildir</small></article>
<article class="metric"><span>Çap / yükseklik oranı</span><strong>${fmt(ratio)}</strong></article><article class="metric"><span>İdeal konik zarf eğik uzunluğu</span><strong>${fmt(slant)} m</strong></article>
<article class="metric"><span>İdeal konik zarf yan alanı</span><strong>${fmt(area)} m²</strong></article><article class="metric"><span>İdeal konik zarf hacmi</span><strong>${fmt(volume)} m³</strong></article>
<article class="metric"><span>Maksimum çap çevresi</span><strong>${fmt(circ)} m</strong></article><article class="metric"><span>Balon yüksekliği</span><strong>${fmt(v.heightMm)} mm</strong></article><article class="metric"><span>Maksimum balon çapı</span><strong>${fmt(v.maxDiameterMm)} mm</strong></article></div>
<p class="hint">Oran = D/H · L = √(H² + (D/2)²) · A = π(D/2)L · V = π(D/2)²H/3 · v = πD × RPM</p>`;out.hidden=false;
}catch(err){error.textContent=err instanceof Error?err.message:"Hesaplama yapılamadı.";error.hidden=false;}});}
