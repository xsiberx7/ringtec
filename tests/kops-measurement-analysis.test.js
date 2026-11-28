import test from "node:test";
import assert from "node:assert/strict";
import { analyzeKopsMeasurementSeries } from "../src/core/kops-measurement-analysis.js";
test("measurement series returns signed bias, MAE, RMSE and MAPE",()=>{const r=analyzeKopsMeasurementSeries([{predicted:"10",measured:"9"},{predicted:"8",measured:"10"}]);assert.equal(r.sampleCount,2);assert.equal(r.bias,-0.5);assert.equal(r.mae,1.5);assert.ok(Math.abs(r.rmse-Math.sqrt(2.5))<1e-12);assert.ok(Math.abs(r.mape-(100*(1/9+2/10)/2))<1e-12);assert.ok(Object.isFrozen(r));assert.ok(Object.isFrozen(r.pairs[0]));});
test("measurement analysis rejects too few samples and invalid values",()=>{assert.throws(()=>analyzeKopsMeasurementSeries([{predicted:1,measured:1}]),/en az iki/);assert.throws(()=>analyzeKopsMeasurementSeries([{predicted:1,measured:1},{predicted:0,measured:2}]),/pozitif/);});
