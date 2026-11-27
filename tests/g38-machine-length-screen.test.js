import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("G38 machine-length screen requires explicit spindle count and gauge and exposes on-request 144-spindle option", async () => {
  const source = await readFile(new URL("../src/ui/g38-machine-length-screen.js", import.meta.url), "utf8");
  assert.match(source, /name="spindleCount" type="number" min="144" max="1824" step="48" inputmode="numeric" value="1824" required/);
  assert.match(source, /name="spindleGaugeMm" required><option value="70" selected>70 mm/);
  assert.ok(source.includes("Başlangıç iğ sayısı: 1.824 (70 mm)"));
  assert.ok(source.includes("75 mm aralıkta üst sınır 1.632 iğdir"));
  assert.ok(source.includes('gaugeField.addEventListener("change"'));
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

test("G38 screen publishes source-qualified ring, tube and DUI reference options", async () => {
  const source = await readFile(new URL("../src/ui/g38-machine-length-screen.js", import.meta.url), "utf8");
  const catalog = await readFile(new URL("../src/core/rieter-ring-machine-reference-catalog.js", import.meta.url), "utf8");
  assert.match(source, /Bilezik, masura ve DUI referans tablosu/);
  assert.match(source, /34 · 36 · 38 · 40 · 42 · 45 mm/);
  assert.match(source, /42 · 45 · 48 · 51 mm; \(54 mm\)/);
  assert.match(source, /180–230 mm/);
  assert.match(source, /220–250 mm/);
  assert.match(source, /DUI 16/);
  assert.match(source, /LENA 28 \+ 34 mm bilezik/);
  assert.match(source, /parantez içinde gösterilir/);
  assert.match(catalog, /ringDiameterAt70mmGauge/);
  assert.match(catalog, /ringDiameterAt75mmGauge/);
  assert.match(catalog, /highSpeedPackageTubeDui/);
  assert.match(catalog, /High-Speed Package: LENA 28 spindle, DUI 16 tube\/spindle dimension and 34 mm ring/);
});

test("G38 reference table remains horizontally readable on phone layouts", async () => {
  const screen = await readFile(new URL("../src/ui/g38-machine-length-screen.js", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(screen, /class="table-wrap"/);
  assert.match(styles, /\.table-wrap\{max-width:100%;overflow-x:auto/);
  assert.match(styles, /\.table-wrap table\{width:100%;min-width:420px/);
});


test("G38 current Rieter FE and SE references remain distinct and source-qualified", async () => {
  const source = await readFile(new URL("../src/ui/g38-machine-length-screen.js", import.meta.url), "utf8");
  assert.match(source, /G 38 teknik veri referansı · güncel Rieter kaynak/);
  assert.match(source, /<td>İplik numarası<\/td><td>Ne 4,5–160<\/td><td>Ne 6,5–160<\/td>/);
  assert.match(source, /<td>Büküm<\/td><td>200–3\.000 T\/m<\/td><td>400–3\.000 T\/m<\/td>/);
  assert.match(source, /<td>Mekanik çekim<\/td><td>8–130<\/td><td>12–95<\/td>/);
  assert.match(source, /<td>Teknolojik çekim<\/td><td>10–80<\/td><td>12–80<\/td>/);
  assert.match(source, /<td>VARIOspin<\/td><td>6–250 \(opsiyon\)<\/td><td>—<\/td>/);
  assert.ok(source.includes("70 mm aralık: 1.824 iğ · 75 mm aralık: 1.632 iğ"));
  assert.match(source, /FE ve SE çekim aralıkları birbirinin yerine kullanılamaz/);
  assert.match(source, /makine seçimi veya çalışma hedefi değildir/);
});


test("G38 screen visibly warns about Turkish and English compressed-air unit conflict", async () => {
  const source = await readFile(new URL("../src/ui/g38-machine-length-screen.js", import.meta.url), "utf8");
  const catalog = await readFile(new URL("../src/core/rieter-ring-machine-reference-catalog.js", import.meta.url), "utf8");
  assert.match(source, /Kaynak kontrol uyarısı · Basınçlı hava tüketimi/);
  assert.match(source, /Türkçe V5 broşüründe 1,5 \/ 1,75 \/ 2 değerleri <b>Nm³\/s<\/b>/);
  assert.match(source, /İngilizce ve Portekizce V5 broşürlerinde aynı değerler <b>Nm³\/h<\/b>/);
  assert.match(source, /3\.600 kat fark/);
  assert.match(source, /hesap girdisi veya tasarım kabulü olarak kullanılmaz/);
  assert.match(catalog, /conflicts with official English V5 source unit Nm³\/h/);
  assert.match(catalog, /The English V5 source explicitly prints compressed-air consumption in Nm³\/h/);
});
