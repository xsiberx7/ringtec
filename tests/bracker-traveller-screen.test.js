import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderBrackerTravellerScreen } from "../src/ui/bracker-traveller-screen.js";

test("kopça seçim asistanı ayrı ve yerel HTML ekranı olarak açılır", async () => {
  const app = { innerHTML: "" };
  renderBrackerTravellerScreen(app);
  assert.match(app.innerHTML, /Kopça seçim asistanı/);
  assert.match(app.innerHTML, /\.\/assets\/kopca-secim-asistani\.html/);
  const asset = await readFile(new URL("../assets/kopca-secim-asistani.html", import.meta.url), "utf8");
  assert.match(asset, /Bräcker Reçetesini Hesapla/);
  assert.match(asset, /Arıza & Bakım/);
  assert.match(asset, /Katalog & Ekipman/);
});
