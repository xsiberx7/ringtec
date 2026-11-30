import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("standalone dynamic spindle profile controls are absent from calculation screens", async () => {
  for (const path of [
    "../src/ui/target-production-screen.js",
    "../src/ui/twist-screen.js",
    "../src/ui/ring-kinematics-screen.js",
    "../src/ui/ring-process-engineering-screen.js"
  ]) {
    const source = await read(path);
    assert.doesNotMatch(source, /spindleSpeedProfileFields|renderSpindleSpeedProfileSummary|calculateSpindleSpeedProfile|spindleRpmCurve/);
  }
});

test("all iğ RPM modules use the single manual iğ-kops curve reference", async () => {
  const main = await read("../src/main.js");
  const editor = await read("../src/ui/spindle-curve-editor-screen.js");
  assert.match(main, /input\[name="spindleRpm"\], input\[name="rpm"\], input\[name="comparisonSpindleRpm"\]/);
  assert.match(main, /renderSpindleCurveReferencePanel\(app,\{curve:manualSpindleCurve,rpmInput,outputName,moduleLabel:/);
  assert.match(main, /renderKopsCenterScreen\(engine,app,\(\)=>manualSpindleCurve/);
  assert.match(editor, /Ortak iğ ve kops sarım devir eğrisi/);
  assert.doesNotMatch(editor, /data-curve-connection|CONNECTION_MODULES/);
});
