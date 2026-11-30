import{shouldRegisterServiceWorker}from"./core/platform-runtime.js";
import{createRieterRingCalculationEngine}from"./core/rieter-ring-calculation-engine.js";
import{renderPermanentModuleNavigation}from"./app/module-catalog.js";
import{calculateRovingRuntime,formatDuration}from"./ui/roving-runtime-form.js";

import{renderElastaneYieldScreen}from"./ui/elastane-yield-screen.js";
import{renderElastaneAdvancedScreen}from"./ui/elastane-advanced-screen.js";
import{renderLikraStockProductionScreen}from"./ui/likra-stock-production-screen.js";
import{renderLikraRovingConsumptionScreen}from"./ui/likra-roving-consumption-screen.js";
import{renderLikraProductMachineScreen}from"./ui/likra-product-machine-screen.js";
import{renderRovingFinishNetYarnScreen}from"./ui/roving-finish-net-yarn-screen.js";
import{renderTargetProductionScreen}from"./ui/target-production-screen.js";
import{renderDraftingScreen}from"./ui/drafting-screen.js";
import{renderTwistScreen}from"./ui/twist-screen.js";
import{renderYarnCountConversionScreen}from"./ui/count-conversion-screen.js";
import{renderCoreYarnCountScreen}from"./ui/core-yarn-count-screen.js";
import{renderQualityIndicatorsScreen}from"./ui/quality-indicators-screen.js";
import{renderRingKinematicsScreen}from"./ui/ring-kinematics-screen.js";
import{renderG38MachineLengthScreen}from"./ui/g38-machine-length-screen.js";
import{renderG37MachineLengthScreen}from"./ui/g37-machine-length-screen.js";
import{renderK48MachineLengthScreen}from"./ui/k48-machine-length-screen.js";
import{renderK46MachineReferenceScreen}from"./ui/k46-machine-reference-screen.js";
import{renderRingProcessEngineeringScreen}from"./ui/ring-process-engineering-screen.js";
import{renderBalloonGeometryScreen}from"./ui/balloon-geometry-screen.js";
import{renderRovingCalculationsScreen}from"./ui/roving-calculations-screen.js";
import{renderKopsCenterScreen}from"./ui/kops-center-screen.js";
import{renderSpindleKopsCurveModule}from"./ui/spindle-kops-curve-module.js";
import{renderSpindleCurveReferencePanel,calculateSpindleCurveSummary,DEFAULT_SPINDLE_CURVE}from"./ui/spindle-curve-editor-screen.js";
import{renderYarnTargetPlannerScreen}from"./ui/yarn-target-planner-screen.js";
import{renderCalculationDashboardScreen}from"./ui/calculation-dashboard-screen.js";
import{renderAboutScreen}from"./ui/about-screen.js";
import{renderProductionTimeLossScreen}from"./ui/production-time-loss-screen.js";
const engine=createRieterRingCalculationEngine(),app=document.querySelector("#app"),nf=new Intl.NumberFormat("tr-TR",{maximumFractionDigits:2}),fmt=n=>nf.format(n);
let activePanel = "home";
let manualSpindleCurve = DEFAULT_SPINDLE_CURVE.map(point=>({...point}));
const liveSummary = { adjustedKops: null, curveAveragePercent: null, averageSpindleRpm: null };
const refreshLiveSummary = () => {
  for (const [key, value, unit] of [["adjustedKops", liveSummary.adjustedKops, " mm"], ["curveAveragePercent", liveSummary.curveAveragePercent, " %"], ["averageSpindleRpm", liveSummary.averageSpindleRpm, ""]]) {
    const target = document.querySelector(`[data-live-summary="${key}"]`);
    if (target) target.textContent = value === null ? "Henüz hesaplanmadı" : fmt(value) + unit;
  }
};
document.addEventListener("ringtex:kops-fill-result", event => {
  liveSummary.adjustedKops = event.detail?.currentMeanDiameterMm ?? null;
  refreshLiveSummary();
});
document.addEventListener("ringtex:spindle-curve-average", event => {
  liveSummary.curveAveragePercent = event.detail?.spindleCurveAverageSpeedPercent ?? null;
  liveSummary.averageSpindleRpm = event.detail?.spindleCurveAverageRpm ?? null;
  refreshLiveSummary();
});

let moduleHistoryEntry = false;
const safe=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
renderPermanentModuleNavigation(document.querySelector("nav"));
function panel(){return `
<section class="panel"><div class="panel-heading"><div><p class="eyebrow">RIETER RING · TEKNİK HESAPLAMA</p><h2>Fitil bobini bitiş süresi</h2></div><span class="pill">Teorik hesap</span></div>
<p class="intro">Bobin ağırlığı, fitil numarası ve ring çalışma değerlerinden bobinin tahmini bitiş süresini ve makinenin toplam fitil tüketimini hesaplayın.</p>
<form id="roving-form" novalidate>
<fieldset><legend>1. Fitil ve iplik numarası</legend><div class="grid">
<label>Fitil numarası<div class="pair"><input name="rovingCount" inputmode="decimal" placeholder="Fitil numarası" required><select name="rovingUnit"><option value="tex">tex</option><option value="dtex">dtex</option><option value="nm">Nm</option><option value="ne">Ne</option></select></div></label>
<label>Çıkış iplik numarası<div class="pair"><input name="yarnCount" inputmode="decimal" placeholder="İplik numarası" required><select name="yarnUnit"><option value="tex">tex</option><option value="dtex">dtex</option><option value="nm">Nm</option><option value="ne">Ne</option></select></div></label></div>
<p class="hint">Özlü iplikte toplam iplik numarası değil, fitilin oluşturduğu kılıf bileşeninin tex değeri kullanılmalıdır.</p></fieldset>
<fieldset><legend>2. Bobin ağırlığı</legend><label class="mode">Hesaplama türü<select name="remainingMode" id="mode"><option value="full">Dolu fitil bobini</option><option value="remaining">Kısmen kullanılmış bobin – kalan net fitil</option></select></label>
<div id="full" class="grid"><label>Dolu bobin ağırlığı (g)<input name="grossBobbinGrams" inputmode="decimal" placeholder="Bobin + fitil" required></label><label>Boş masura darası (g)<input name="cardboardTubeTareGrams" inputmode="decimal" placeholder="Boş masura" required></label></div>
<div id="remaining" class="grid" hidden><label>Kalan net fitil ağırlığı (g)<input name="remainingNetRovingGrams" inputmode="decimal" placeholder="Masura hariç fitil" required></label></div></fieldset>
<fieldset><legend>3. Rieter RING çalışma değerleri</legend><div class="grid">
<label>İğ devri (dev/dak)<input name="spindleRpm" inputmode="decimal" placeholder="İğ devri" required></label><label>Büküm (TPM)<input name="twistTpm" inputmode="decimal" placeholder="Tur/metre" required></label>
<label>Makinenin toplam iğ sayısı<input name="machineSpindleCount" type="number" min="1" step="1" placeholder="Örn. doğrulanmış iğ sayısı" required></label><label>Aktif iğ sayısı<input name="activeSpindleCount" type="number" min="1" step="1" placeholder="Örn. doğrulanmış iğ sayısı" required></label></div>
<p class="hint">Makinenizin doğrulanmış toplam iğ sayısını ve hesaplamada kullanılacak aktif iğ sayısını girin. Aktif iğ sayısı toplam iğ sayısını aşamaz.</p></fieldset>

<button class="primary" type="submit">Bitiş süresini hesapla</button><p id="error" class="error" role="alert" hidden></p></form>
<section id="results" class="results" aria-live="polite" hidden></section>
<p class="disclaimer">Tahmin kesintisiz çalışma varsayımına dayanır. Duruşlar, fitil kopuşları, ekleme, bobin değişimi, atık ve bobinler arasındaki doluluk farkları hesaba katılmaz. Makineye özgü ayar veya çalışma limiti önermez.</p></section>`;}
function result(r){const end=r.estimatedEndAt.toLocaleString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});return `
<div class="result-heading"><div><p class="eyebrow">HESAPLAMA SONUCU</p><h3>Fitil bobini tahmini bitişi</h3></div><span class="pill">Kesintisiz çalışma</span></div>

<div class="results-grid"><article class="metric featured"><span>Bobinin kalan çalışma süresi</span><strong>${safe(formatDuration(r.runtimeMinutes))}</strong><small>Tahmini bitiş: ${safe(end)}</small></article>
<article class="metric"><span>Net fitil ağırlığı</span><strong>${fmt(r.netRovingGrams)} g</strong></article><article class="metric"><span>Hesaplanan fitil uzunluğu</span><strong>${fmt(r.packageLengthM)} m</strong></article>
<article class="metric"><span>Fitil besleme hızı</span><strong>${fmt(r.feedSpeedMPerMin)} m/dak</strong></article><article class="metric"><span>Toplam çekim</span><strong>${fmt(r.totalDraft)} kat</strong></article>
<article class="metric"><span>Makine toplam fitil tüketimi</span><strong>${fmt(r.machineConsumptionKgPerHour)} kg/saat</strong><small>Girilen aktif iğ sayısına göre</small></article></div>
<p class="hint">Fitil tex: ${fmt(r.rovingTex)} · Çıkış bileşeni tex: ${fmt(r.outputYarnTex)}</p>`;}
function render(){app.innerHTML=panel();const form=document.querySelector("#roving-form"),mode=document.querySelector("#mode"),full=document.querySelector("#full"),remaining=document.querySelector("#remaining"),error=document.querySelector("#error"),out=document.querySelector("#results");
const change=()=>{const rem=mode.value==="remaining";full.hidden=rem;remaining.hidden=!rem;full.querySelectorAll("input").forEach(x=>x.required=!rem);remaining.querySelectorAll("input").forEach(x=>x.required=rem);error.hidden=true;out.hidden=true;};mode.addEventListener("change",change);change();
form.addEventListener("submit",e=>{e.preventDefault();error.hidden=true;out.hidden=true;try{const r=calculateRovingRuntime(engine,Object.fromEntries(new FormData(form).entries()));out.innerHTML=result(r);out.hidden=false;}catch(err){error.textContent=err instanceof Error?err.message:"Hesaplama yapılamadı.";error.hidden=false;}});}
function renderPanel(b){
 if(!b)return false;
 activePanel = b.dataset.panel;
 document.querySelectorAll("nav [data-panel]").forEach(x=>{x.classList.toggle("active",x===b);if(x===b){x.setAttribute("aria-current","page");}else{x.removeAttribute("aria-current");}});
 if(b.dataset.panel==="about")renderAboutScreen(app);
 else if(b.dataset.panel==="home")renderCalculationDashboardScreen(app,openPanel,liveSummary);
 else if(b.dataset.panel==="count")renderYarnCountConversionScreen(engine,app);
 else if(b.dataset.panel==="core-yarn-count")renderCoreYarnCountScreen(engine,app);
 else if(b.dataset.panel==="target-production")renderTargetProductionScreen(engine,app);
 else if(b.dataset.panel==="roving-runtime")render();
 else if(b.dataset.panel==="roving-calculations")renderRovingCalculationsScreen(engine,app);
 else if(b.dataset.panel==="elastane")renderElastaneYieldScreen(engine,app);
 else if(b.dataset.panel==="elastane-advanced")renderElastaneAdvancedScreen(engine,app);
 else if(b.dataset.panel==="likra-stock-production")renderLikraStockProductionScreen(app);
 else if(b.dataset.panel==="likra-roving-consumption")renderLikraRovingConsumptionScreen(app);
 else if(b.dataset.panel==="likra-product-machine")renderLikraProductMachineScreen(app);
 else if(b.dataset.panel==="roving-finish-net-yarn")renderRovingFinishNetYarnScreen(app);
 
 else if(b.dataset.panel==="draft")renderDraftingScreen(engine,app);
 else if(b.dataset.panel==="twist")renderTwistScreen(engine,app);
 else if(b.dataset.panel==="quality")renderQualityIndicatorsScreen(engine,app);
 else if(b.dataset.panel==="ring-kinematics")renderRingKinematicsScreen(engine,app);
 
 else if(b.dataset.panel==="g37-machine-length")renderG37MachineLengthScreen(engine,app);
 else if(b.dataset.panel==="g38-machine-length")renderG38MachineLengthScreen(engine,app);
 else if(b.dataset.panel==="k48-machine-length")renderK48MachineLengthScreen(engine,app);
 else if(b.dataset.panel==="k46-machine-reference")renderK46MachineReferenceScreen(app);
 else if(b.dataset.panel==="ring-process-engineering")renderRingProcessEngineeringScreen(engine,app);
 else if(b.dataset.panel==="balloon")renderBalloonGeometryScreen(engine,app);
 else if(b.dataset.panel==="kops-winding-center")renderKopsCenterScreen(engine,app,()=>manualSpindleCurve,result=>{liveSummary.adjustedKops=result.currentMeanDiameterMm;refreshLiveSummary();},{initialPoints:manualSpindleCurve,onCurveChange:curve=>{manualSpindleCurve=curve;liveSummary.curveAveragePercent=calculateSpindleCurveSummary(curve).meanSpeedPercentByPosition;refreshLiveSummary();}});
 else if(b.dataset.panel==="spindle-kops-curves")renderSpindleKopsCurveModule(app,{initialSpindleCurve:manualSpindleCurve,onSpindleCurveChange:curve=>{manualSpindleCurve=curve;liveSummary.curveAveragePercent=calculateSpindleCurveSummary(curve).meanSpeedPercentByPosition;refreshLiveSummary();}});
 
 else if(b.dataset.panel==="yarn-target")renderYarnTargetPlannerScreen(engine,app);
 else if(b.dataset.panel==="time-loss")renderProductionTimeLossScreen(app);
 else app.innerHTML='<section class="panel"><h2>Bu ekran sonraki aşamada hazırlanacak.</h2><p>Mevcut hesaplama ekranlarından birini seçin.</p></section>';
 // Siyah-beyaz tema yalnızca hesaplama modüllerinde etkin; ana sayfa ve Hakkında hariç.
 document.querySelector(".app-content")?.classList.toggle("calculation-monochrome", activePanel !== "home" && activePanel !== "about");
 const curveModuleLabels = {"roving-runtime":"Fitil bobini bitiş süresi","roving-calculations":"Fitil hesaplamaları","target-production":"Hedef üretim ve takım planlama",twist:"İplik büküm ve çıkış hızı","ring-kinematics":"Bilezik ve iğ kinematiği","ring-process-engineering":"Ring süreç mühendisliği","balloon":"Balon geometrisi","yarn-target":"İplik hedef planlama","roving-finish-net-yarn":"Fitil bitiş ve net iplik","likra-stock-production":"Likra stok ve üretim","likra-product-machine":"Likra ürün ve makine","elastane-advanced":"Likra tüketim ve bobin"};
 const rpmInputs=activePanel!=="kops-winding-center"
  ? Array.from(app.querySelectorAll('input[name="spindleRpm"], input[name="rpm"], input[name="comparisonSpindleRpm"]'))
  : [];
 if(manualSpindleCurve) {
  for(const rpmInput of rpmInputs) {
   const outputName=rpmInput.name;
   renderSpindleCurveReferencePanel(app,{curve:manualSpindleCurve,rpmInput,outputName,moduleLabel:curveModuleLabels[activePanel]||"Ortak iğ ve kops eğrisi"});
  }
 }
 const calculationTarget=app.querySelector(".panel form, .panel .calculator, .panel .calculation-form, .panel fieldset")||app.querySelector(".panel")||app;
 calculationTarget.scrollIntoView({behavior:"smooth",block:"start"});
 return true;
}
function activatePanel(b){
 if(!b)return false;
 const nextPanel = b.dataset.panel;
 if(nextPanel === "home" && activePanel !== "home" && moduleHistoryEntry){
  window.history.back();
  return true;
 }
 if(nextPanel !== "home" && activePanel === "home" && !moduleHistoryEntry){
  window.history.pushState({ringtexModuleOpen:true}, "", window.location.href);
  moduleHistoryEntry = true;
 }
 return renderPanel(b);
}
function openPanel(name){const b=document.querySelector(`nav [data-panel="${name}"]`);return b?activatePanel(b):false;}
window.addEventListener("popstate",()=>{
 moduleHistoryEntry = false;
 if(activePanel !== "home"){
  const homeButton=document.querySelector('nav [data-panel="home"]');
  renderPanel(homeButton);
 }
});
document.querySelectorAll("nav [data-panel]").forEach(b=>b.addEventListener("click",()=>activatePanel(b)));
document.querySelector("[data-bottom-home]")?.addEventListener("click",()=>openPanel("home"));
document.querySelector("[data-bottom-back]")?.addEventListener("click",()=>{if(moduleHistoryEntry)window.history.back();else openPanel("home");});
renderCalculationDashboardScreen(app,openPanel,liveSummary);

if (shouldRegisterServiceWorker(globalThis)) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
}
