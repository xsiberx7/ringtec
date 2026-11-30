import{renderRingCopTargetScreen}from"./ring-cop-target-screen.js";
import{renderRingYarnMassLengthScreen}from"./ring-yarn-mass-length-screen.js";
import{renderRingPackageGeometryScreen}from"./ring-package-geometry-screen.js";
import{renderKopsFillSimulationScreen}from"./kops-fill-simulation-screen.js";
import{renderHalfCopYieldScreen}from"./half-cop-yield-screen.js";
import{renderIntegratedRovingToCopSimulationScreen}from"./integrated-roving-to-cop-simulation-screen.js";
import{renderSpindleCurveEditorScreen}from"./spindle-curve-editor-screen.js";

export function renderKopsCenterScreen(engine,app,getSpindleCurve=()=>null,onKopsResult=()=>{},curveOptions={}){
  const tabs=[
    {id:"target",label:"Ağırlık & hedef",render:renderRingCopTargetScreen},
    {id:"mass-length",label:"Kütle & uzunluk",render:renderRingYarnMassLengthScreen},
    {id:"geometry",label:"Geometri & doluluk",render:renderRingPackageGeometryScreen},
    {id:"fill-simulation",label:"Dolum simülasyonu",render:(_engine,content)=>renderKopsFillSimulationScreen(content,getSpindleCurve,onKopsResult)},
    {id:"half-cop",label:"Yarım kops tamamlama",render:renderHalfCopYieldScreen},
    {id:"integrated",label:"Fitilden kops simülasyonu",render:(_engine,content)=>renderIntegratedRovingToCopSimulationScreen(content)},
    {id:"spindle-curve",label:"Sarım devir eğrisi",render:(_engine,content)=>renderSpindleCurveEditorScreen(content,curveOptions)}
  ];
  app.innerHTML='<section class="panel"><div class="panel-heading"><div><p class="eyebrow">RIETER RING · BİRLEŞİK HESAPLAMA</p><h2>KOPS hesaplama merkezi</h2></div><span class="pill">Teorik hesaplar</span></div><p class="intro">Kops ağırlığı, masura darası, iplik kütlesi ve uzunluğu, hedef kops adedi, ölçüme dayalı paket geometrisi ve dinamik dolum simülasyonu tek merkezde toplandı. Alt hesaplama ekranları arasında geçiş yapabilirsiniz.</p><nav class="subnav" aria-label="Kops hesaplama bölümleri">'+tabs.map(t=>'<button type="button" data-kops-tab="'+t.id+'">'+t.label+'</button>').join("")+'</nav><div id="kops-center-content"></div><p class="disclaimer">Tüm hesaplamalar kullanıcı girdilerine dayalı teorik sonuçlardır. Geometri/doluluk bölümü ölçülen ölçüler ve ayrıca girilen görünür paket yoğunluğu gerektirir. Bu merkez canlı üretim, stok veya makine kontrolü yapmaz; Rieter modeline özgü ayar ya da limit üretmez.</p></section>';
  const content=app.querySelector("#kops-center-content");
  const select=id=>{const tab=tabs.find(item=>item.id===id)||tabs[0];app.querySelectorAll("[data-kops-tab]").forEach(button=>{const active=button.dataset.kopsTab===tab.id;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));});tab.render(engine,content);};
  app.querySelectorAll("[data-kops-tab]").forEach(button=>button.addEventListener("click",()=>select(button.dataset.kopsTab)));
  select("target");
}
