import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { renderFitilFinishScreen } from "../src/ui/fitil-finish-screen.js";

test("fitil bitiş modülü bağımsız yerel ekran olarak açılır ve kaynak hesap parametrelerini korur", async () => {
  const app = { innerHTML: "" };
  renderFitilFinishScreen(app);
  assert.match(app.innerHTML, /Fitil bitiş ve net iplik/);
  assert.match(app.innerHTML, /assets\/fitil-bitis-net-iplik\.html/);
  const asset = await readFile(new URL("../assets/fitil-bitis-net-iplik.html", import.meta.url), "utf8");
  for (const token of ["1824", "18500", "820", "1.693", "rovingKg", "wastePct", "startTime", "wa.me"]) assert.ok(asset.includes(token), `fitil asset missing ${token}`);
});
