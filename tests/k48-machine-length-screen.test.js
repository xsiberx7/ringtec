import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("K48 screen keeps machine inputs explicit and uses the canonical calculation", async () => {
  const source = await readFile(new URL("../src/ui/k48-machine-length-screen.js", import.meta.url), "utf8");
  assert.match(source, /name="spindleCount" type="number" min="144" max="1824" step="48" value="1824"/);
  assert.match(source, /name="spindleGaugeMm" required><option value="70" selected>70 mm/);
  assert.ok(source.includes("Başlangıç iğ sayısı: 1.824 (70 mm)"));
  assert.ok(source.includes("75 mm aralıkta üst sınır 1.632 iğdir"));
  assert.ok(source.includes('gaugeField.addEventListener("change"'));
  assert.match(source, /name="special144SpindleConfiguration" type="checkbox"/);
  assert.match(source, /name="intermediateDrive" required/);
  assert.match(source, /engine\.run\("rieter\.k48\.machine-length",input\)/);
  assert.match(source, /630 mm \(70 mm\) \/ 600 mm \(75 mm\)/);
});

test("K48 screen preserves the V6 brochure versus current product-page draft distinction", async () => {
  const source = await readFile(new URL("../src/ui/k48-machine-length-screen.js", import.meta.url), "utf8");
  assert.match(source, /Kaynak: Rieter K 48 Türkçe V6 broşürü, sayfa 31/);
  assert.match(source, /Çekim · standart<\/td><td>8–130 mekanik · 8–80 teknolojik/);
  assert.match(source, /V6 broşüründe standart mekanik çekim 8–130 kat olarak verilir/);
  assert.match(source, /Rieter ürün sayfasında 8–120 kat değeri de yer alır/);
  assert.match(source, /Kaynak\/revizyon farkı korunmuştur/);
});

test("K48 technical references include count, twist, spindle and high-speed package details", async () => {
  const source = await readFile(new URL("../src/ui/k48-machine-length-screen.js", import.meta.url), "utf8");
  assert.match(source, /Ne 20–160/);
  assert.match(source, /Ne 20–100/);
  assert.match(source, /Ne 20–250/);
  assert.match(source, /200–3\.000 T\/m/);
  assert.match(source, /28\.000 dev\/dak'ya kadar \/ 40 m\/dak'ya kadar/);
  assert.match(source, /LENA 28 iğ ve 34 mm bilezik koşuluyla/);
});

test("K48 screen is routed and all calculation assets are precached for offline use", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const serviceWorker = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  assert.match(main, /dataset\.panel===\"k48-machine-length\"\)renderK48MachineLengthScreen/);
  assert.match(serviceWorker, /\.\/src\/ui\/k48-machine-length-screen\.js/);
  assert.match(serviceWorker, /\.\/src\/core\/k48-machine-length-calculations\.js/);
  assert.match(serviceWorker, /\.\/src\/core\/register-k48-machine-length-calculations\.js/);
});

test("K48 technical tables remain horizontally readable on phone layouts", async () => {
  const source = await readFile(new URL("../src/ui/k48-machine-length-screen.js", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(source, /class="table-wrap"/);
  assert.match(styles, /\.table-wrap\{max-width:100%;overflow-x:auto/);
  assert.match(styles, /\.table-wrap table\{width:100%;min-width:420px/);
});
