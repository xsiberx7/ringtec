import test from 'node:test';
import assert from 'node:assert/strict';
import {resultNumber,resultRange,roundResult,checkedRatio} from '../src/core/result-validation.js';
test('finite result validation',()=>{assert.equal(resultNumber(2.5),2.5);assert.throws(()=>resultNumber(NaN));assert.throws(()=>resultNumber(Infinity));});
test('result bounds inclusive and exclusive',()=>{assert.equal(resultRange(10,{min:0,max:10}),10);assert.throws(()=>resultRange(11,{min:0,max:10}));assert.throws(()=>resultRange(0,{min:0,max:10,inclusive:false}));});
test('rounding precision validated',()=>{assert.equal(roundResult(2.345,2),2.35);assert.equal(roundResult(2.345,1),2.3);assert.throws(()=>roundResult(1,-1));assert.throws(()=>roundResult(1,13));});
test('checked ratios reject zero denominator and range violations',()=>{assert.equal(checkedRatio(5,2,{min:0,max:5}),2.5);assert.throws(()=>checkedRatio(1,0));assert.throws(()=>checkedRatio(-1,2,{min:0}));});