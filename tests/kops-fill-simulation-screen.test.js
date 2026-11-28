import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("KOPS center exposes the conical fill simulation as a dedicated tab", async () => {
  const source = await readFile(new URL("../src/ui/kops-center-screen.js", import.meta.url), "utf8");
  assert.match(source, /renderKopsFillSimulationScreen/);
  assert.match(source, /id:"fill-simulation",label:"Dolum simülasyonu"/);
});

test("offline shell includes the simulation core and screen with a new cache version", async () => {
  const source = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  assert.ok(Number(source.match(/ringtex-offline-v(\d+)/)?.[1])>=22);
  assert.match(source, /\.\/src\/core\/kops-fill-simulation\.js/);
  assert.match(source, /\.\/src\/ui\/kops-fill-simulation-screen\.js/);
});
