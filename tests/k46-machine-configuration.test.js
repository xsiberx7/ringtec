import test from "node:test";
import assert from "node:assert/strict";
import {
  RIETER_K46_DEFAULT_SPINDLE_COUNT,
  RIETER_K46_MAX_SPINDLES,
  validateRieterK46SpindleCount
} from "../src/core/k46-machine-configuration.js";
import { readFile } from "node:fs/promises";

test("K46 defaults to 1,824 spindles and allows an editable integer count", () => {
  assert.equal(RIETER_K46_DEFAULT_SPINDLE_COUNT, 1824);
  assert.equal(RIETER_K46_MAX_SPINDLES, 1824);
  assert.equal(validateRieterK46SpindleCount(1824), 1824);
  assert.equal(validateRieterK46SpindleCount("1632"), 1632);
  assert.equal(validateRieterK46SpindleCount(1440), 1440);
});

test("K46 spindle count rejects values outside the published maximum and non-integers", () => {
  for (const value of [0, -48, 1825, 1824.5, "not-a-number", NaN, Infinity]) {
    assert.throws(() => validateRieterK46SpindleCount(value));
  }
});

test("K46 configuration screen exposes editable 1,824 default and avoids unverified K48 geometry", async () => {
  const source = await readFile(new URL("../src/ui/k46-machine-configuration-screen.js", import.meta.url), "utf8");
  assert.match(source, /name="spindleCount" type="number" min="1" max="1824" step="1"/);
  assert.match(source, /value="\\$\\{RIETER_K46_DEFAULT_SPINDLE_COUNT\\}"/);
  assert.match(source, /K 46 makine uzunluğu hesabı bu ekranda yapılmaz/);
  assert.match(source, /K 48 sabit ölçüleri kullanılmaz/);
  assert.match(source, /validateRieterK46SpindleCount/);
});

test("K46 configuration is available from navigation and works offline", async () => {
  const main = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  const navigation = await readFile(new URL("../src/app/module-catalog.js", import.meta.url), "utf8");
  const serviceWorker = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
  assert.match(main, /renderK46MachineConfigurationScreen/);
  assert.match(main, /dataset\.panel==="k46-machine-configuration"/);
  assert.match(navigation, /id: "k46-machine-configuration"/);
  assert.match(serviceWorker, /\.\/src\/ui\/k46-machine-configuration-screen\.js/);
  assert.match(serviceWorker, /\.\/src\/core\/k46-machine-configuration\.js/);
});
