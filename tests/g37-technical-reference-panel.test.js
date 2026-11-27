import test from "node:test";
import assert from "node:assert/strict";
import { renderG37MachineLengthScreen } from "../src/ui/g37-machine-length-screen.js";
import { getRieterRingMachineReference } from "../src/core/rieter-ring-machine-reference-catalog.js";

test("G37 screen exposes source-qualified V7 technical ranges", () => {
  const elements = new Map([
    ["#g37-length-form", { addEventListener() {} }],
    ["#g37-length-error", { hidden: true }],
    ["#g37-length-result", { hidden: true }]
  ]);
  const app = {
    innerHTML: "",
    querySelector(selector) {
      const element = elements.get(selector);
      if (!element) throw new Error(`Unexpected selector: ${selector}`);
      return element;
    }
  };
  renderG37MachineLengthScreen({ run() { throw new Error("not used during render"); } }, app);
  assert.match(app.innerHTML, /G 37 teknik veri referansları/);
  assert.match(app.innerHTML, /90–3,7 tex/);
  assert.match(app.innerHTML, /Ne 6,5–160/);
  assert.match(app.innerHTML, /400–3\.000 T\/m/);
  assert.match(app.innerHTML, /12–95 mekanik/);
  assert.match(app.innerHTML, /28\.000 dev\/dak'ya kadar/);
});

test("G37 1200 economic configuration remains distinct from standard G37", () => {
  const elements = new Map([
    ["#g37-length-form", { addEventListener() {} }],
    ["#g37-length-error", { hidden: true }],
    ["#g37-length-result", { hidden: true }]
  ]);
  const app = {
    innerHTML: "",
    querySelector(selector) {
      const element = elements.get(selector);
      if (!element) throw new Error(`Unexpected selector: ${selector}`);
      return element;
    }
  };
  renderG37MachineLengthScreen({ run() { throw new Error("not used during render"); } }, app);
  assert.match(app.innerHTML, /G 37 1200 ekonomik varyantı ayrı konfigürasyondur/);
  assert.match(app.innerHTML, /Novibra HPS 20 ile en fazla 20\.000 dev\/dak/);
  assert.match(app.innerHTML, /invertörsüz tek taraflı emiş/);
  assert.match(app.innerHTML, /55 kW ana motor/);
  assert.match(app.innerHTML, /G 37 1200 için ayrı 20\.000 dev\/dak verisi geçerlidir/);
});


test("G37 V7 ring, tube and machine-width references remain source-qualified and distinct", () => {
  const elements = new Map([
    ["#g37-length-form", { addEventListener() {} }],
    ["#g37-length-error", { hidden: true }],
    ["#g37-length-result", { hidden: true }]
  ]);
  const app = {
    innerHTML: "",
    querySelector(selector) {
      const element = elements.get(selector);
      if (!element) throw new Error(`Unexpected selector: ${selector}`);
      return element;
    }
  };
  renderG37MachineLengthScreen({ run() { throw new Error("not used during render"); } }, app);
  assert.match(app.innerHTML, /Bilezik, masura, DUI ve makine genişliği referansları/);
  assert.match(app.innerHTML, /34 · 36 · 38 · 40 · 42 · 45 mm/);
  assert.match(app.innerHTML, /42 · 45 · 48 · 51 · \(54\) mm/);
  assert.match(app.innerHTML, /180–230 mm/);
  assert.match(app.innerHTML, /220–250 mm/);
  assert.match(app.innerHTML, /DUI 16/);
  assert.match(app.innerHTML, /LENA 28 \+ 34 mm bilezik/);
  assert.match(app.innerHTML, /İğ merkezi üzerinde/);
  assert.match(app.innerHTML, /660 mm/);
  assert.match(app.innerHTML, /1\.062 mm/);
  assert.match(app.innerHTML, /1\.380 mm/);
  assert.match(app.innerHTML, /1\.586 mm/);
  assert.match(app.innerHTML, /Genişlik değerleri birbirine eklenmez/);

  const g37 = getRieterRingMachineReference("G37");
  const source = g37.sourceRecords.find(({ id }) => id === "g37-brochure-v7-tr");
  assert.equal(source.specifications.find(({ key }) => key === "ringDiameterAt70mmGauge").value, "34 / 36 / 38 / 40 / 42 / 45");
  assert.equal(source.specifications.find(({ key }) => key === "ringDiameterAt75mmGauge").value, "42 / 45 / 48 / 51 / (54)");
  assert.equal(source.specifications.find(({ key }) => key === "tubeLengthAt70mmGauge").value, "180–230");
  assert.equal(source.specifications.find(({ key }) => key === "tubeLengthAt75mmGauge").value, "220–250");
  assert.equal(source.specifications.find(({ key }) => key === "machineWidthAtSpindleCenter").value, 660);
  assert.equal(source.specifications.find(({ key }) => key === "machineWidthWithROBOSpin").value, 1586);
});
