import test from "node:test";
import assert from "node:assert/strict";
import {
  validateSpindleCurvePoints,
  calculateSpindleCurveSummary
} from "../src/ui/spindle-curve-editor-screen.js";

const sample = [
  { positionMm: 14, speedPercent: 90 },
  { positionMm: 25, speedPercent: 94 },
  { positionMm: 45, speedPercent: 97 },
  { positionMm: 70, speedPercent: 100 },
  { positionMm: 165, speedPercent: 98 },
  { positionMm: 175, speedPercent: 85 }
];

test("manual spindle curve validates, sorts and freezes user points", () => {
  const curve = validateSpindleCurvePoints([sample[2], sample[0], sample[1]]);
  assert.deepEqual(curve.map(point => point.positionMm), [14, 25, 45]);
  assert.ok(Object.isFrozen(curve));
  assert.ok(curve.every(Object.isFrozen));
});

test("manual curve summary uses trapezoid area weighted by position, not time", () => {
  const summary = calculateSpindleCurveSummary(sample);
  assert.equal(summary.pointCount, 6);
  assert.equal(summary.startPositionMm, 14);
  assert.equal(summary.endPositionMm, 175);
  assert.ok(summary.meanSpeedPercentByPosition > 90);
  assert.ok(summary.meanSpeedPercentByPosition < 100);
  assert.equal(summary.scope, "MANUAL_REFERENCE_CURVE");
  assert.ok(Object.isFrozen(summary));
});

test("manual curve rejects too few/many points and out-of-range values", () => {
  assert.throws(() => validateSpindleCurvePoints([sample[0]]), /en az 2/);
  assert.throws(() => validateSpindleCurvePoints(Array.from({ length: 41 }, (_, i) => ({ positionMm: i, speedPercent: 90 }))), /en az 2/);
  assert.throws(() => validateSpindleCurvePoints([{ positionMm: -1, speedPercent: 90 }, sample[1]]), /0–175 mm/);
  assert.throws(() => validateSpindleCurvePoints([sample[0], { positionMm: 30, speedPercent: 101 }]), /%60–%100/);
});

test("manual curve rejects duplicate positions", () => {
  assert.throws(() => validateSpindleCurvePoints([
    { positionMm: 20, speedPercent: 90 },
    { positionMm: 20, speedPercent: 95 }
  ]), /konumu farklı/);
});

test("manual curve is not wired as machine control or production recommendation", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../src/ui/spindle-curve-editor-screen.js", import.meta.url), "utf8");
  assert.match(source, /kalıcı kayıt yapılmaz/);
  assert.match(source, /bağlı modüllerde girilen maksimum iğ devrine uygulanarak referans devir üretir/);
  assert.match(source, /dinamik çevrim profili veya doğrulanmış makine kontrol ayarı değildir/);
});


test("winding-height curve interpolation returns the exact point and interpolates between points", async () => {
  const { interpolateSpindleCurve } = await import("../src/ui/spindle-curve-editor-screen.js");
  assert.deepEqual(interpolateSpindleCurve(sample, 70), { positionMm: 70, speedPercent: 100 });
  const between = interpolateSpindleCurve(sample, 35, 15000);
  assert.equal(between.speedPercent, 95.5);
  assert.equal(between.referenceSpindleRpm, 14325);
});

test("winding-height curve interpolation rejects extrapolation and invalid reference RPM", async () => {
  const { interpolateSpindleCurve } = await import("../src/ui/spindle-curve-editor-screen.js");
  assert.throws(() => interpolateSpindleCurve(sample, 10), /eğri aralığında/);
  assert.throws(() => interpolateSpindleCurve(sample, 180), /eğri aralığında/);
  assert.throws(() => interpolateSpindleCurve(sample, 70, 0), /sıfırdan büyük/);
});
