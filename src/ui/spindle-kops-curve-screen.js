import { calculateKopsFillSimulation } from "../core/kops-fill-simulation.js";

const fields = [
  ["yarnCount","İplik numarası","20","number"],["yarnUnit","Numara birimi","ne","select"],
  ["twistTpm","Büküm (T/m)","800","number"],["spindleRpm","Çalışma iğ devri (dev/dak)","14000","number"],
  ["activeSpindleCount","Aktif iğ sayısı","1824","number"],["cycles","Çevrim sayısı","1","number"],
  ["tubeDiameterMm","Boş masura çapı (mm)","16","number"],["windingHeightMm","Sarım yüksekliği (mm)","150","number"],
  ["taperDifferenceMm","Üst-alt çap farkı (mm)","20","number"],["targetMeanDiameterMm","Hedef ortalama kops çapı (mm)","45","number"],
  ["effectiveDensity","Efektif paket yoğunluğu (g/cm³)","0.42","number"],
  ["startSpindleRpm","Başlangıç devri","0","number"],["accelerationMinutes","Hızlanma süresi (dk)","5","number"],
  ["normalRunMinutes","Normal çalışma süresi (dk)","45","number"],["decelerationMinutes","Yavaşlama süresi (dk)","3","number"],
  ["doffingSpindleRpm","Takım alma devri","1000","number"],["doffingMinutes","Takım alma süresi (dk)","2","number"]
];

function fieldMarkup([name,label,value,type]) {
  if (type === "select") return `<label class="curve-field"><span>${label}</span><select name="${name}"><option value="ne" selected>Ne</option><option value="nm">Nm</option><option value="tex">tex</option><option value="dtex">dtex</option></select></label>`;
  return `<label class="curve-field"><span>${label}</span><input name="${name}" type="number" step="any" value="${value}" required></label>`;
}

function chartSvg(title, points, color, yLabel) {
  const width=640,height=220,left=54,right=18,top=26,bottom=38;
  const xs=points.map(p=>p.x), ys=points.map(p=>p.y);
  const xmax=Math.max(...xs,1), ymin=Math.min(...ys,0), ymax=Math.max(...ys,1);
  const px=x=>left+(x/xmax)*(width-left-right);
  const py=y=>height-bottom-((y-ymin)/(ymax-ymin||1))*(height-top-bottom);
  const path=points.map((p,i)=>(i?"L":"M")+px(p.x).toFixed(1)+","+py(p.y).toFixed(1)).join(" ");
  return `<section class="curve-chart"><h3>${title}</h3><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${title} grafiği"><path d="M${left} ${top}V${height-bottom}H${width-right}" fill="none" stroke="currentColor" opacity=".35"/><path d="${path}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${points.map(p=>`<circle cx="${px(p.x)}" cy="${py(p.y)}" r="4" fill="${color}"/>`).join("")}<text x="${left}" y="16" fill="currentColor" font-size="12">${yLabel}</text><text x="${width-right}" y="${height-8}" text-anchor="end" fill="currentColor" font-size="12">Süre (dk)</text></svg></section>`;
}

export function renderSpindleKopsCurveScreen(app) {
  app.innerHTML = `
    <section class="panel curve-module">
      <p class="eyebrow">RINGTEX · BAĞIMSIZ EĞRİ MODÜLÜ</p>
      <h2>Devir ve Kops Eğrisi</h2>
      <p class="dashboard-subtitle">Hızlanma, normal çalışma, yavaşlama ve takım alma aşamalarını tek ekranda inceleyin.</p>
      <form class="curve-form">
        <h3>İplik ve makine bilgileri</h3><div class="curve-fields">${fields.slice(0,11).map(fieldMarkup).join("")}</div>
        <h3>Dinamik devir çevrimi</h3><div class="curve-fields">${fields.slice(11).map(fieldMarkup).join("")}</div>
        <button class="curve-calculate" type="submit">EĞRİLERİ HESAPLA</button>
      </form>
      <p class="curve-error" role="alert" hidden></p>
      <div class="curve-results" hidden></div>
      <p class="curve-note">Kops eğrisi, girilen geometri ve efektif yoğunluk varsayımlarıyla oluşturulan model tahminidir. Gerçek makine ölçümü yerine geçmez.</p>
    </section>`;
  const form=app.querySelector(".curve-form"), results=app.querySelector(".curve-results"), error=app.querySelector(".curve-error");
  form.addEventListener("submit", event=>{
    event.preventDefault(); error.hidden=true; results.hidden=true;
    try {
      const raw=Object.fromEntries(new FormData(form).entries());
      const result=calculateKopsFillSimulation(raw);
      const p=result.profile;
      const speedPoints=[
        {x:0,y:p.startSpindleRpm},
        {x:p.accelerationMinutes,y:p.targetSpindleRpm},
        {x:p.accelerationMinutes+p.normalRunMinutes,y:p.targetSpindleRpm},
        {x:p.accelerationMinutes+p.normalRunMinutes+p.decelerationMinutes,y:p.doffingSpindleRpm},
        {x:p.totalMinutes,y:p.doffingSpindleRpm}
      ];
      const activeDuration=p.accelerationMinutes+p.normalRunMinutes+p.decelerationMinutes;
      const startDiameter=Number(result.tubeDiameterMm);
      const endDiameter=result.currentMeanDiameterMm;
      const kopsPoints=speedPoints.map(point=>{
        const progress=Math.max(0,Math.min(1,point.x/Math.max(activeDuration,0.0001)));
        const d=Math.sqrt(startDiameter**2+(endDiameter**2-startDiameter**2)*progress);
        return {x:point.x,y:d};
      });
      results.innerHTML=`
        <div class="curve-metrics">
          <article><span>ORTALAMA İĞ DEVRİ</span><strong>${p.averageSpindleRpm.toFixed(0)} dev/dak</strong></article>
          <article><span>SON KOPS ORTALAMA ÇAPI</span><strong>${result.currentMeanDiameterMm.toFixed(2)} mm</strong></article>
          <article><span>KOPS DOLULUK</span><strong>${result.fillPercent.toFixed(1)}%</strong></article>
          <article><span>TOPLAM İPLİK</span><strong>${result.totalMachineYarnKg.toFixed(2)} kg</strong></article>
          <article><span>ÇEVRİM SÜRESİ</span><strong>${result.totalCycleMinutes.toFixed(1)} dk</strong></article>
        </div>
        ${chartSvg("İĞ DEVRİ EĞRİSİ",speedPoints,"#35b8ff","İğ devri (dev/dak)")}
        ${chartSvg("KOPS ÇAPI EĞRİSİ",kopsPoints,"#39d6a3","Ortalama çap (mm)")}
        <p class="curve-note">Kops çapı eğrisi, sarım süresince paket hacminin düzenli arttığı kabulüyle yaklaşık gösterilir.</p>`;
      results.hidden=false;
    } catch (e) { error.textContent=e.message || "Hesaplama yapılamadı."; error.hidden=false; }
  });
}
