import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("G38 machine-length screen requires explicit spindle count and gauge and exposes on-request 144-spindle option", async () => {
  const source = await readFile(new URL("../src/ui/g38-machine-length-screen.js", import.meta.url), "utf8");
  assert.match(source, /name="spindleCount" type="number" min="144" step="48" inputmode="numeric" placeholder="İğ sayısı" required/);
  assert.match(source, /name="spindleGaugeMm" required><option value="70">70 mm/);
  assert.doesNotMatch(source, /name="(?:spindleCount|spindleGaugeMm)"[^>]*selected|name="spindleCount"[^>]*value="\d+"/);
  assert.doesNotMatch(source, /name="spindleCount"[^>]*(?:readonly|disabled)/i);
  assert.match(source, /name="special144SpindleConfiguration" type="checkbox"/);
  assert.match(source, /yalnızca talep üzerine/);
  assert.match(source, /special144SpindleConfiguration: raw\.special144SpindleConfiguration === "on"/);
  assert.match(source, /engine\.run\("rieter\.g38\.machine-length", input\)/);
});

test("G38 machine-length screen is routed and precached for offline use", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const serviceWorker = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  assert.match(main, /dataset\.panel===\"g38-machine-length\"\)renderG38MachineLengthScreen/);
  assert.match(serviceWorker, /\.\/src\/ui\/g38-machine-length-screen\.js/);
  assert.match(serviceWorker, /\.\/src\/core\/g38-machine-length-calculations\.js/);
  assert.match(serviceWorker, /\.\/src\/core\/register-g38-machine-length-calculations\.js/);
});


test("G38 screen exposes brochure-backed machine width references without treating them as additive", async () => {
  const source = await readFile(new URL("../src/ui/g38-machine-length-screen.js", import.meta.url), "utf8");
  assert.match(source, /Broşürde yayımlanan makine genişlikleri/);
  assert.match(source, /İğ merkezi üzerinden<\/span><strong>660 mm/);
  assert.match(source, /Dofer içeride<\/span><strong>1\.062 mm/);
  assert.match(source, /Dofer dışarıda<\/span><strong>1\.380 mm/);
  assert.match(source, /ROBOspin ile makine genişliği<\/span><strong>1\.586 mm/);
  assert.match(source, /Bunlar farklı referans ölçüleridir; birbirine eklenmez/);
  assert.match(source, /genişlik ölçüleri sayfa 31/);
});
