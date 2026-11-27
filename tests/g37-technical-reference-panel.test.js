import test from "node:test";
import assert from "node:assert/strict";
import { renderG37MachineLengthScreen } from "../src/ui/g37-machine-length-screen.js";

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
