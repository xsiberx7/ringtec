import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Rieter G38 FE and SE published references remain distinct and source-linked", async () => {
  const reference = await readFile(new URL("../docs/RIETER-MACHINE-REFERENCE.md", import.meta.url), "utf8");
  assert.match(reference, /ring-spinning-machine-g-38/);
  assert.ok(reference.includes("| İplik numarası | 4.5–160 Ne | 6.5–160 Ne |"));
  assert.match(reference, /200–3,000 T\/m \| 400–3,000 T\/m/);
  assert.match(reference, /VARIOspin ile çekim/);
});

test("Rieter G37 reference is separately sourced and not merged with G38", async () => {
  const reference = await readFile(new URL("../docs/RIETER-MACHINE-REFERENCE.md", import.meta.url), "utf8");
  assert.match(reference, /g-37-ring-spinning-machine-brochure/);
  assert.match(reference, /1,824/);
  assert.match(reference, /1,632/);
  assert.match(reference, /G 37 verileri G 38'e/);
});

test("K46 and K48 compact ring references stay model-separated and source-linked", async () => {
  const reference = await readFile(new URL("../docs/RIETER-MACHINE-REFERENCE.md", import.meta.url), "utf8");
  assert.match(reference, /K 46 — kompakt ring eğirme/);
  assert.match(reference, /K 48 — kompakt ring eğirme/);
  assert.match(reference, /pdf\.directindustry\.com\/pdf\/rieter\/k-46-compact-spinning-machine/);
  assert.match(reference, /rieter-k-48-compact-spinning-machine-brochure-3237-v6-99474-tr\.pdf/);
  assert.match(reference, /25\.000 dev\/dak/);
  assert.match(reference, /28\.000 dev\/dak/);
  assert.match(reference, /K 46 ve K 48 kompakt ring eğirme makinesi ailesinde ayrı model kayıtlarıdır/);
});

test("K48 source discrepancies are retained instead of silently merged", async () => {
  const reference = await readFile(new URL("../docs/RIETER-MACHINE-REFERENCE.md", import.meta.url), "utf8");
  assert.match(reference, /8–120 kat gösterilir/);
  assert.match(reference, /8–130 kat/);
  assert.match(reference, /değerler ortalanmaz veya sessizce uzlaştırılmaz/);
});

test("editable 1,824 installed spindle defaults are separated from manufacturer-wide presets", async () => {
  const reference = await readFile(new URL("../docs/RIETER-MACHINE-REFERENCE.md", import.meta.url), "utf8");
  assert.match(reference, /Kullanıcının açık kurulu-konfigürasyon talimatıyla/);
  assert.match(reference, /1\.824 iğ başlangıç girdisi kullanılır; bu alan düzenlenebilir/);
  assert.match(reference, /üretici tarafından her makineye uygulanacak genel bir varsayılan değildir/);
  assert.match(reference, /K 46 iğ aralığı ve makine uzunluğu sabitleri bu kaynaktan çıkarılamaz/);
});
