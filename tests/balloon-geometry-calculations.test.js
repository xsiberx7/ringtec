import test from "node:test";
import assert from "node:assert/strict";
import {
  balloonDiameterHeightRatio,
  balloonConicalEnvelopeSlantLengthM,
  balloonConicalEnvelopeLateralAreaM2,
  balloonConicalEnvelopeVolumeM3,
  balloonMaximumDiameterCircumferenceM,
  balloonBoundaryPeripheralSpeedMPerMin
} from "../src/core/balloon-geometry-calculations.js";
import { createRieterRingCalculationEngine } from "../src/core/rieter-ring-calculation-engine.js";

test("idealized balloon cone geometry follows entered diameter and height", () => {
  const d = 100, h = 200, r = 0.05, hm = 0.2, l = Math.hypot(hm, r);
  assert.equal(balloonDiameterHeightRatio(d, h), 0.5);
  assert.ok(Math.abs(balloonConicalEnvelopeSlantLengthM(d, h) - l) < 1e-12);
  assert.ok(Math.abs(balloonConicalEnvelopeLateralAreaM2(d, h) - Math.PI * r * l) < 1e-12);
  assert.ok(Math.abs(balloonConicalEnvelopeVolumeM3(d, h) - Math.PI * r * r * hm / 3) < 1e-12);
});

test("maximum diameter circumference and peripheral reference speed are consistent", () => {
  assert.ok(Math.abs(balloonMaximumDiameterCircumferenceM(100) - Math.PI * 0.1) < 1e-12);
  assert.ok(Math.abs(balloonBoundaryPeripheralSpeedMPerMin(100, 1000) - Math.PI * 0.1 * 1000) < 1e-10);
});

test("balloon geometry rejects non-positive inputs", () => {
  assert.throws(() => balloonDiameterHeightRatio(0, 100));
  assert.throws(() => balloonDiameterHeightRatio(100, 0));
  assert.throws(() => balloonConicalEnvelopeSlantLengthM(-1, 100));
  assert.throws(() => balloonConicalEnvelopeVolumeM3(100, -1));
  assert.throws(() => balloonMaximumDiameterCircumferenceM(0));
  assert.throws(() => balloonBoundaryPeripheralSpeedMPerMin(100, 0));
});

test("balloon calculations are registered in the canonical engine", () => {
  const e = createRieterRingCalculationEngine(), g = { maxDiameterMm: 100, heightMm: 200 };
  assert.equal(e.list().length, 109);
  assert.equal(e.run("ring.balloon.diameter-height-ratio", g).value, 0.5);
  assert.ok(Math.abs(e.run("ring.balloon.conical-envelope-slant-length", g).value - Math.hypot(0.2, 0.05)) < 1e-12);
  assert.ok(Math.abs(e.run("ring.balloon.conical-envelope-lateral-area", g).value - Math.PI * 0.05 * Math.hypot(0.2, 0.05)) < 1e-12);
  assert.ok(Math.abs(e.run("ring.balloon.conical-envelope-volume", g).value - Math.PI * 0.05 ** 2 * 0.2 / 3) < 1e-12);
  assert.ok(Math.abs(e.run("ring.balloon.maximum-diameter-circumference", { maxDiameterMm: 100 }).value - Math.PI * 0.1) < 1e-12);
  assert.ok(Math.abs(e.run("ring.balloon.boundary-peripheral-speed", { maxDiameterMm: 100, spindleRpm: 1000 }).value - Math.PI * 0.1 * 1000) < 1e-10);
  assert.throws(() => e.run("ring.balloon.diameter-height-ratio", { maxDiameterMm: 100, heightMm: 0 }));
  assert.throws(() => e.run("ring.balloon.boundary-peripheral-speed", { maxDiameterMm: 100, spindleRpm: 1000, travellerRpm: 990 }), /Unknown inputs/);
});

test("balloon geometry rejects non-finite ratios and overflowed derived results", () => {
  assert.throws(() => balloonDiameterHeightRatio(Number.MAX_VALUE, Number.MIN_VALUE), /sonlu/);
  assert.throws(() => balloonConicalEnvelopeLateralAreaM2(Number.MAX_VALUE, Number.MAX_VALUE), /sonlu/);
  assert.throws(() => balloonConicalEnvelopeVolumeM3(Number.MAX_VALUE, Number.MAX_VALUE), /sonlu/);
  assert.throws(() => balloonBoundaryPeripheralSpeedMPerMin(Number.MAX_VALUE, Number.MAX_VALUE), /sonlu/);
});

test("balloon geometry rejects derived values lost to floating-point underflow", () => {
  assert.throws(() => balloonConicalEnvelopeSlantLengthM(Number.MIN_VALUE, Number.MIN_VALUE), /sıfırdan büyük/);
  assert.throws(() => balloonMaximumDiameterCircumferenceM(Number.MIN_VALUE), /sıfırdan büyük/);
});
