const CACHE_NAME = "ringtex-offline-v53";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./service-worker.js",
  "./assets/ringtex-icon.svg",
  "./assets/ringtex-hero.svg",
  "./src/app/module-catalog.js",
  "./src/core/balloon-geometry-calculations.js",
  "./src/core/calculation-engine.js",
  "./src/core/calculation-history.js",
  "./src/core/platform-runtime.js",
  "./src/core/production-time-loss-calculations.js",
  "./src/core/calculation-module-assembly.js",
  "./src/core/calculation-registry.js",
  "./src/core/calculations.js",
  "./src/core/core-yarn-calculations.js",
  "./src/core/drafting-calculations.js",
  "./src/core/elastane.js",
  "./src/core/engine-tests.js",
  "./src/core/engine.js",
  "./src/core/measurement-range-calculations.js",
  "./src/core/quality-indicator-calculations.js",
  "./src/core/register-balloon-geometry-calculations.js",
  "./src/core/register-core-yarn-calculations.js",
  "./src/core/register-drafting-calculations.js",
  "./src/core/register-measurement-range-calculations.js",
  "./src/core/register-quality-indicator-calculations.js",
  "./src/core/register-reverse-calculations.js",
  "./src/core/register-ring-cop-target-calculations.js",
  "./src/core/register-ring-kinematics-calculations.js",
  "./src/core/register-ring-package-geometry-calculations.js",
  "./src/core/register-ring-yarn-mass-length-calculations.js",
  "./src/core/register-roving-calculations.js",
  "./src/core/register-skill-calculations.js",
  "./src/core/register-target-production-calculations.js",
  "./src/core/result-validation.js",
  "./src/core/rieter-ring-calculation-engine.js",
  "./src/core/rieter-ring-context.js",
  "./src/core/rieter-machine-reference-catalog.js",
  "./src/core/rieter-ring-machine-reference-catalog.js",
  "./src/core/g37-machine-length-calculations.js",
  "./src/core/register-g37-machine-length-calculations.js",
  "./src/core/k48-machine-length-calculations.js",
  "./src/core/register-k48-machine-length-calculations.js",
  "./src/core/g38-machine-length-calculations.js",
  "./src/core/register-g38-machine-length-calculations.js",
  "./src/ui/g37-machine-length-screen.js",
  "./src/ui/k48-machine-length-screen.js",
  "./src/ui/k46-machine-reference-screen.js",
  "./src/ui/g38-machine-length-screen.js",
  "./src/core/ring-cop-target-calculations.js",
  "./src/core/ring-kinematics-calculations.js",
  "./src/core/ring-package-geometry-calculations.js",
  "./src/core/ring-reverse-calculations.js",
  "./src/core/ring-yarn-mass-length-calculations.js",
  "./src/core/roving-calculations.js",
  "./src/core/skill-calculations.js",
  "./src/core/spindle-speed-profile.js",
  "./src/core/kops-fill-simulation.js",
  "./src/core/kops-measurement-analysis.js",
  "./src/core/integrated-roving-to-cop-simulation.js",
  "./src/core/integrated-scenario-management.js",
  "./src/core/target-production-calculations.js",
  "./src/core/units.js",
  "./src/core/validators.js",
  "./src/main.js",
  "./src/skills/registry.js",
  "./src/styles.css",
  "./src/ui/about-screen.js",
  "./src/ui/balloon-geometry-screen.js",
  "./src/ui/calculation-dashboard-screen.js",
  "./src/ui/calculation-trace.js",
  "./src/ui/core-yarn-count-screen.js",
  "./src/ui/count-conversion-screen.js",
  "./src/ui/drafting-screen.js",
  "./src/ui/elastane-advanced-screen.js",
  "./src/ui/likra-stock-production-screen.js",
  "./src/ui/likra-roving-consumption-screen.js",
  "./src/ui/likra-product-machine-screen.js",
  "./src/ui/roving-finish-net-yarn-screen.js",
  "./src/ui/elastane-yield-form.js",
  "./src/ui/elastane-yield-screen.js",
  "./src/ui/half-cop-yield-form.js",
  "./src/ui/half-cop-yield-screen.js",
  "./src/ui/input-validation.js",
  "./src/ui/kops-center-screen.js",
  "./src/ui/kops-fill-simulation-screen.js",
  "./src/ui/integrated-roving-to-cop-simulation-screen.js",
  "./src/ui/quality-indicators-screen.js",
  "./src/ui/production-time-loss-screen.js",
  "./src/ui/quality-validation.js",
  "./src/ui/ring-cop-target-screen.js",
  "./src/ui/ring-kinematics-screen.js",
  "./src/ui/ring-package-geometry-screen.js",
  "./src/ui/ring-process-engineering-screen.js",
  "./src/ui/ring-yarn-mass-length-screen.js",
  "./src/ui/roving-calculations-screen.js",
  "./src/ui/roving-runtime-form.js",
  "./src/ui/spindle-speed-profile.js",
  "./src/ui/spindle-curve-editor-screen.js",
  "./src/ui/spindle-kops-curve-module.js",
  "./src/ui/target-production-screen.js",
  "./src/ui/twist-screen.js",
  "./src/ui/yarn-target-planner-screen.js"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy));
      return response;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});
