import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Fitil ve Rieter modülleri ikinci iframe ekranı oluşturmadan uygulama içine yerleşir", async () => {
  const [fitilScreen, curveScreen, trackerScreen, embeddedRenderer] = await Promise.all([
    readFile(new URL("../src/ui/fitil-finish-screen.js", import.meta.url), "utf8"),
    readFile(new URL("../src/ui/rieter-114-curve-screen.js", import.meta.url), "utf8"),
    readFile(new URL("../src/ui/business-machine-tracker-screen.js", import.meta.url), "utf8"),
    readFile(new URL("../src/ui/embedded-html-screen.js", import.meta.url), "utf8")
  ]);

  for (const screen of [fitilScreen, curveScreen]) {
    assert.match(screen, /renderEmbeddedHtmlScreen/);
    assert.doesNotMatch(screen, /<iframe|createElement\(["']iframe/i);
  }
  assert.match(fitilScreen, /assets\/fitil-bitis-net-iplik\.html/);
  assert.match(curveScreen, /assets\/rieter-11-4-devir-egrisi\.html/);
  assert.match(embeddedRenderer, /DOMParser/);
  assert.match(embeddedRenderer, /root\.replaceChildren/);
  assert.match(embeddedRenderer, /scopedCss/);
  assert.match(trackerScreen, /class="panel tracker-panel"/);
  assert.doesNotMatch(trackerScreen, /<iframe|createElement\(["']iframe/i);
});

test("Fitil bitiş modülü kaynak hesap parametrelerini ve çevrimdışı kaydı korur", async () => {
  const asset = await readFile(new URL("../assets/fitil-bitis-net-iplik.html", import.meta.url), "utf8");
  for (const token of ["1824", "18500", "820", "1.693", "rovingKg", "wastePct", "startTime", "wa.me", "ringtex_fitil_hesap_v1"]) {
    assert.ok(asset.includes(token), `fitil asset missing ${token}`);
  }
});

test("Rieter 11.4 eğri dosyası kendi makine ve eğri ayarlarını korur", async () => {
  const asset = await readFile(new URL("../assets/rieter-11-4-devir-egrisi.html", import.meta.url), "utf8");
  for (const token of ["G38", "K46", "K48", "rieterModel", "maxSpindleRpm", "defaultPoints", "ringtex_11_4_curve_rieter_v2"]) {
    assert.ok(asset.includes(token), `Rieter curve asset missing ${token}`);
  }
});
