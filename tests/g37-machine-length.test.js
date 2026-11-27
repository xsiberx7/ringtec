import test from "node:test";
import assert from "node:assert/strict";
import { calculateRieterG37MachineLengthMm } from "../src/core/g37-machine-length-calculations.js";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";
const base={machineVariant:"standard",spindleCount:1824,spindleGaugeMm:70,suctionConfiguration:"double-sided",endConfiguration:"winder-link",intermediateDrive:"with-imd",rawMaterialCategory:"cotton"};
test("G37 V7 standard brochure example calculates 70,076 mm",()=>{const r=calculateRieterG37MachineLengthMm(base);assert.equal(r.spindleSectionLengthMm,63840);assert.equal(r.intermediateDriveMm,600);assert.equal(r.fixedLengthMm,5636);assert.equal(r.totalLengthMm,70076);});
test("G37 single-sided suction supports 1,632 spindles with IMD",()=>{const r=calculateRieterG37MachineLengthMm({...base,spindleCount:1632,suctionConfiguration:"single-sided",endConfiguration:"roboload",intermediateDrive:"with-imd"});assert.equal(r.totalLengthMm,57120+600+5185);});
test("G37 no-IMD limits vary by gauge and raw material",()=>{assert.doesNotThrow(()=>calculateRieterG37MachineLengthMm({...base,spindleCount:1248,suctionConfiguration:"single-sided",intermediateDrive:"without-imd",rawMaterialCategory:"other"}));assert.doesNotThrow(()=>calculateRieterG37MachineLengthMm({...base,spindleCount:1440,suctionConfiguration:"single-sided",intermediateDrive:"without-imd",rawMaterialCategory:"cotton"}));assert.throws(()=>calculateRieterG37MachineLengthMm({...base,spindleCount:1440,suctionConfiguration:"single-sided",intermediateDrive:"without-imd",rawMaterialCategory:"other"}));assert.throws(()=>calculateRieterG37MachineLengthMm({...base,spindleCount:1296,spindleGaugeMm:75,suctionConfiguration:"single-sided",intermediateDrive:"without-imd",rawMaterialCategory:"cotton"}));});
test("G37 double-sided suction requires IMD and at least 1,296 spindles",()=>{assert.throws(()=>calculateRieterG37MachineLengthMm({...base,spindleCount:1248}));assert.throws(()=>calculateRieterG37MachineLengthMm({...base,intermediateDrive:"without-imd"}));assert.doesNotThrow(()=>calculateRieterG37MachineLengthMm({...base,spindleCount:1296}));});
test("G37 1200 economic variant keeps brochure limits but requires actual machine-end and IMD inputs",()=>{const input={machineVariant:"g37-1200",spindleCount:1200,spindleGaugeMm:70,suctionConfiguration:"single-sided",endConfiguration:"roboload",intermediateDrive:"without-imd"};const r=calculateRieterG37MachineLengthMm(input);assert.equal(r.spindleSectionLengthMm,42000);assert.equal(r.fixedLengthMm,5185);assert.equal(r.totalLengthMm,47185);assert.equal(r.intermediateDriveMm,0);const withImd=calculateRieterG37MachineLengthMm({...input,intermediateDrive:"with-imd"});assert.equal(withImd.totalLengthMm,47785);assert.equal(withImd.intermediateDriveMm,600);const wildload=calculateRieterG37MachineLengthMm({...input,endConfiguration:"roboload-wildload"});assert.equal(wildload.fixedLengthMm,5828);assert.equal(wildload.totalLengthMm,47828);const winder=calculateRieterG37MachineLengthMm({...input,endConfiguration:"winder-link"});assert.equal(winder.fixedLengthMm,4180);assert.equal(winder.totalLengthMm,46180);for(const patch of [{spindleCount:1248},{spindleGaugeMm:75},{suctionConfiguration:"double-sided"}])assert.throws(()=>calculateRieterG37MachineLengthMm({...input,...patch}));});
test("G37 144-spindle minimum requires explicit special-order selection",()=>{const input={...base,spindleCount:144,suctionConfiguration:"single-sided",endConfiguration:"winder-link",intermediateDrive:"without-imd",special144SpindleConfiguration:true};assert.throws(()=>calculateRieterG37MachineLengthMm({...input,special144SpindleConfiguration:false}));assert.equal(calculateRieterG37MachineLengthMm(input).totalLengthMm,9220);});
test("G37 calculator rejects unsupported capacities, enums and fractional counts",()=>{for(const patch of [{spindleCount:300},{spindleGaugeMm:72},{suctionConfiguration:"invalid"},{endConfiguration:"invalid"},{intermediateDrive:"invalid"},{spindleCount:1872}])assert.throws(()=>calculateRieterG37MachineLengthMm({...base,...patch}));});
test("G37 machine-length equation is registered in canonical engine",()=>{const e=createRieterRingCalculationEngine();assert.equal(e.has("rieter.g37.machine-length"),true);assert.equal(e.run("rieter.g37.machine-length",base).value,70076);assert.equal(e.run("rieter.g37.machine-length",{machineVariant:"g37-1200",spindleCount:1200,spindleGaugeMm:70,suctionConfiguration:"single-sided",endConfiguration:"roboload",intermediateDrive:"without-imd"}).value,47185);assert.equal(e.run("rieter.g37.machine-length",{machineVariant:"g37-1200",spindleCount:1200,spindleGaugeMm:70,suctionConfiguration:"single-sided",endConfiguration:"roboload",intermediateDrive:"with-imd"}).value,47785);});

import { readFile } from "node:fs/promises";
import { renderG37MachineLengthScreen } from "../src/ui/g37-machine-length-screen.js";
test("G37 screen is routed and its source-qualified variants are visible",async()=>{
 const source=await readFile(new URL("../src/main.js",import.meta.url),"utf8");
 const serviceWorker=await readFile(new URL("../service-worker.js",import.meta.url),"utf8");
 const screenSource=await readFile(new URL("../src/ui/g37-machine-length-screen.js",import.meta.url),"utf8");
 assert.match(source,/dataset\.panel===\"g37-machine-length\"\)renderG37MachineLengthScreen/);
 assert.match(serviceWorker,/\.\/src\/ui\/g37-machine-length-screen\.js/);
 const app={innerHTML:"",querySelector:()=>({addEventListener(){}})};
 renderG37MachineLengthScreen(createRieterRingCalculationEngine(),app);
 assert.match(app.innerHTML,/G 37 1200 ekonomik varyant/);
 assert.match(app.innerHTML,/Makine varyantı/);
 assert.match(app.innerHTML,/name="spindleCount" type="number" min="144" max="1824" step="48" value="1824"/);
 assert.match(app.innerHTML,/name="spindleGaugeMm" required><option value="70" selected>70 mm/);
 assert.ok(app.innerHTML.includes("Başlangıç iğ sayısı: 1.824 (70 mm)"));
 assert.ok(screenSource.includes('variantField.addEventListener("change"'));
 assert.ok(screenSource.includes('gaugeField.addEventListener("change"'));
 assert.match(app.innerHTML,/V7 teknik broşürü/);
 assert.match(app.innerHTML,/İnvertör bilgisi ara tahrik \(IMD\) ile aynı şey değildir/);
});

import { getRieterRingMachineReference } from "../src/core/rieter-ring-machine-reference-catalog.js";
test("G37 V7 screen exposes source-qualified ring, tube, DUI and width references", async () => {
 const source=await readFile(new URL("../src/ui/g37-machine-length-screen.js",import.meta.url),"utf8");
 const catalog=getRieterRingMachineReference("G 37");
 assert.match(source,/Bilezik, masura, DUI ve makine genişliği referansları/);
 assert.match(source,/34 · 36 · 38 · 40 · 42 · 45 mm/);
 assert.match(source,/42 · 45 · 48 · 51 · \(54\) mm/);
 assert.match(source,/180–230 mm/);
 assert.match(source,/220–250 mm/);
 assert.match(source,/DUI 18 \/ DUI 20/);
 assert.match(source,/LENA 28 \+ 34 mm bilezik/);
 assert.match(source,/1\.586 mm/);
 assert.match(catalog.sourceRecords[0].specifications.find(x=>x.key==="ringDiameterAt75mmGauge").value,/\(54\)/);
 for (const key of ["tubeDui","highSpeedPackageTubeDui","machineWidthAtSpindleCenter","machineWidthDofferInside","machineWidthDofferOutside","machineWidthWithROBOSpin"]) {
  assert.ok(catalog.sourceRecords[0].specifications.some(x=>x.key===key),`missing G37 reference: ${key}`);
 }
});
test("G37 reference table uses responsive phone-safe table styling", async () => {
 const source=await readFile(new URL("../src/ui/g37-machine-length-screen.js",import.meta.url),"utf8");
 const styles=await readFile(new URL("../src/styles.css",import.meta.url),"utf8");
 assert.match(source, /class="table-wrap"/);
 assert.match(styles, /\.table-wrap\{max-width:100%;overflow-x:auto/);
});
