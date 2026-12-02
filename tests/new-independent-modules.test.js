import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderClipSimulatorScreen } from "../src/ui/clip-simulator-screen.js";
import { renderFitilFinishScreen } from "../src/ui/fitil-finish-screen.js";

test("klips simülatörü bağımsız yerel ekran olarak açılır ve klips seçeneklerini içerir", async () => {
  const app = { innerHTML: "" };
  renderClipSimulatorScreen(app);
  assert.match(app.innerHTML, /Klips simülatörü/);
  assert.match(app.innerHTML, /assets\/klips-simulator\.html/);
  const asset = await readFile(new URL("../assets/klips-simulator.html", import.meta.url), "utf8");
  for (const token of ["RINGTEX | RİNG İPLİK KLİPS SİMÜLATÖRÜ", "G38", "K46", "K48", "1.8", "5.5", "ringtex_klips_v6"]) assert.ok(asset.includes(token), `klips asset missing ${token}`);
});

test("fitil bitiş modülü bağımsız yerel ekran olarak açılır ve kaynak hesap parametrelerini korur", async () => {
  const app = { innerHTML: "" };
  renderFitilFinishScreen(app);
  assert.match(app.innerHTML, /Fitil bitiş ve net iplik/);
  assert.match(app.innerHTML, /assets\/fitil-bitis-net-iplik\.html/);
  const asset = await readFile(new URL("../assets/fitil-bitis-net-iplik.html", import.meta.url), "utf8");
  for (const token of ["1824", "18500", "820", "1.693", "rovingKg", "wastePct", "startTime", "wa.me"]) assert.ok(asset.includes(token), `fitil asset missing ${token}`);
});
