import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Rieter G38 FE and SE published references remain distinct and source-linked", async () => {
  const reference = await readFile(new URL("../docs/RIETER-MACHINE-REFERENCE.md", import.meta.url), "utf8");
  assert.match(reference, /rieter-ring-spinning-machine-g-38/);
  assert.match(reference, /İplik numarası \\| 4\\.5–160 Ne \\| 6\\.5–160 Ne/);
  assert.match(reference, /200–3,000 T\/m \| 400–3,000 T\/m/);
  assert.match(reference, /VARIOspin ile çekim/);
});

test("Rieter G37 reference is separately sourced and not merged with G38", async () => {
  const reference = await readFile(new URL("../docs/RIETER-MACHINE-REFERENCE.md", import.meta.url), "utf8");
  assert.match(reference, /rieter-g-37-ring-spinning-machine-brochure/);
  assert.match(reference, /1,824/);
  assert.match(reference, /1,632/);
  assert.match(reference, /G 37 verileri G 38'e/);
});

test("published machine ranges are not used as automatic defaults or presets", async () => {
  const reference = await readFile(new URL("../docs/RIETER-MACHINE-REFERENCE.md", import.meta.url), "utf8");
  assert.match(reference, /Hiçbir değer hesaplama alanına otomatik doldurulmaz/);
  assert.match(reference, /Henüz hesaplama motorunda makine varsayılanı/);
});
