import { shouldRegisterServiceWorker } from "./core/platform-runtime.js";
import { createRieterRingCalculationEngine } from "./core/rieter-ring-calculation-engine.js";
import { renderPermanentModuleNavigation } from "./app/module-catalog.js";
import { renderElastaneYieldScreen } from "./ui/elastane-yield-screen.js";
import { renderElastaneAdvancedScreen } from "./ui/elastane-advanced-screen.js";
import { renderLikraStockProductionScreen } from "./ui/likra-stock-production-screen.js";
import { renderG38MachineLengthScreen } from "./ui/g38-machine-length-screen.js";
import { renderG37MachineLengthScreen } from "./ui/g37-machine-length-screen.js";
import { renderK48MachineLengthScreen } from "./ui/k48-machine-length-screen.js";
import { renderK46MachineReferenceScreen } from "./ui/k46-machine-reference-screen.js";
import { renderCalculationDashboardScreen } from "./ui/calculation-dashboard-screen.js";
import { renderAboutScreen } from "./ui/about-screen.js";
import { renderFitilFinishScreen } from "./ui/fitil-finish-screen.js";
import { renderBusinessMachineTrackerScreen } from "./ui/business-machine-tracker-screen.js";
import { renderRieter114CurveScreen } from "./ui/rieter-114-curve-screen.js";

const engine = createRieterRingCalculationEngine();
const app = document.querySelector("#app");
let activePanel = "home";
let moduleHistoryEntry = false;
renderPermanentModuleNavigation(document.querySelector("nav"));

function renderPanel(b) {
  if (!b) return false;
  activePanel = b.dataset.panel;
  document.querySelectorAll("nav [data-panel]").forEach(item => {
    item.classList.toggle("active", item === b);
    if (item === b) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  if(b.dataset.panel==="about")renderAboutScreen(app);
  else if(b.dataset.panel==="home")renderCalculationDashboardScreen(app,openPanel);
  else if(b.dataset.panel==="elastane")renderElastaneYieldScreen(engine,app);
  else if(b.dataset.panel==="elastane-advanced")renderElastaneAdvancedScreen(engine,app);
  else if(b.dataset.panel==="likra-stock-production")renderLikraStockProductionScreen(app);
  else if(b.dataset.panel==="g37-machine-length")renderG37MachineLengthScreen(engine,app);
  else if(b.dataset.panel==="g38-machine-length")renderG38MachineLengthScreen(engine,app);
  else if(b.dataset.panel==="k48-machine-length")renderK48MachineLengthScreen(engine,app);
  else if(b.dataset.panel==="k46-machine-reference")renderK46MachineReferenceScreen(app);
  else if(b.dataset.panel==="fitil-finish")renderFitilFinishScreen(app);
  else if(b.dataset.panel==="business-machine-tracker")renderBusinessMachineTrackerScreen(app);
  else if(b.dataset.panel==="rieter-114-curve")renderRieter114CurveScreen(app);
  else app.innerHTML = '<section class="panel"><h2>Bu ekran bulunamadı.</h2></section>';
  document.querySelector(".app-content")?.classList.toggle("calculation-monochrome", activePanel !== "home" && activePanel !== "about");
  const calculationTarget = app.querySelector(".panel form, .panel .calculator, .panel .calculation-form, .panel fieldset") || app.querySelector(".panel") || app;
  calculationTarget.scrollIntoView?.({ behavior: "smooth", block: "start" });
  return true;
}
function activatePanel(b) {
  if (!b) return false;
  const nextPanel = b.dataset.panel;
  if (nextPanel === "home" && activePanel !== "home" && moduleHistoryEntry) {
    window.history.back();
    return true;
  }
  if (nextPanel !== "home" && activePanel === "home" && !moduleHistoryEntry) {
    window.history.pushState({ringtexModuleOpen:true}, "", window.location.href);
    moduleHistoryEntry = true;
  }
  return renderPanel(b);
}
function openPanel(name){const b=document.querySelector(`nav [data-panel="${name}"]`);return b?activatePanel(b):false;}
window.addEventListener("popstate", () => {
  moduleHistoryEntry = false;
  if(activePanel !== "home") {
    const homeButton = document.querySelector('nav [data-panel="home"]');
    renderPanel(homeButton);
  }
});
document.querySelectorAll("nav [data-panel]").forEach(b=>b.addEventListener("click",()=>activatePanel(b)));
document.querySelector("[data-bottom-home]")?.addEventListener("click", () => openPanel("home"));
document.querySelector("[data-bottom-back]")?.addEventListener("click", () => {
  if (moduleHistoryEntry) window.history.back();
  else openPanel("home");
});
renderCalculationDashboardScreen(app, openPanel);
if (shouldRegisterServiceWorker(globalThis)) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
}