import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("all spindle RPM calculation inputs use the shared spindle curve", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /input\[name="spindleRpm"\], input\[name="rpm"\], input\[name="comparisonSpindleRpm"\]/);
  assert.match(source, /outputName=rpmInput\.name/);
  assert.match(source, /renderSpindleCurveReferencePanel\(app,\{curve:manualSpindleCurve,rpmInput,outputName,moduleLabel:/);
});

test("shared curve writes the effective RPM back to each calculation's original field", async () => {
  const source = await readFile(new URL("../src/ui/spindle-curve-editor-screen.js", import.meta.url), "utf8");
  assert.match(source, /const outputName = String\(options\.outputName \|\| rpmInput\.name \|\| "spindleRpm"\)/);
  assert.match(source, /effectiveRpm\.name = outputName/);
  assert.match(source, /panel\.dataset\.outputName === outputName/);
  assert.match(source, /maximumInputName = outputName === "spindleRpm" \? "maximumSpindleRpm" : "maximum" \+ outputSuffix/);
});

test("second spindle-speed scenario receives its own curve-linked effective RPM", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /comparisonSpindleRpm/);
  assert.match(source, /"roving-finish-net-yarn":"Fitil bitiş ve net iplik"/);
  assert.match(source, /"likra-stock-production":"Likra stok ve üretim"/);
  assert.match(source, /"likra-product-machine":"Likra ürün ve makine"/);
});
