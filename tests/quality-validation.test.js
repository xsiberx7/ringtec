import test from "node:test";
import assert from "node:assert/strict";
import { validateQualityInputs } from "../src/ui/quality-validation.js";
const valid={targetTex:20,measuredTex:20.2,targetTpm:900,measuredTpm:910,meanValue:5,standardDeviation:0.2,minValue:4.8,maxValue:5.2,totalBreaks:0,activeSpindleCount:1000,runningHours:8};
test("quality input validation accepts valid measurements",()=>assert.equal(validateQualityInputs(valid),true));
test("quality validation rejects zero core values",()=>{for(const key of ["targetTex","measuredTex","targetTpm","measuredTpm","meanValue","runningHours"])assert.throws(()=>validateQualityInputs({...valid,[key]:0}));});
test("quality validation rejects negative deviation and inverted range",()=>{assert.throws(()=>validateQualityInputs({...valid,standardDeviation:-1}));assert.throws(()=>validateQualityInputs({...valid,minValue:6,maxValue:5}));});
test("quality validation requires nonnegative integer breaks and positive spindle integer",()=>{assert.throws(()=>validateQualityInputs({...valid,totalBreaks:-1}));assert.throws(()=>validateQualityInputs({...valid,totalBreaks:1.2}));assert.throws(()=>validateQualityInputs({...valid,activeSpindleCount:0}));assert.throws(()=>validateQualityInputs({...valid,activeSpindleCount:2.5}));});
