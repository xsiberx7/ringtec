import test from 'node:test';
import assert from 'node:assert/strict';
import {finiteNumber,positiveNumber,boundedNumber,integerNumber,requiredText} from '../src/core/validators.js';

test('numeric validator accepts decimal comma input',()=>assert.equal(finiteNumber('12,5'),12.5));
test('numeric validator rejects empty and non-finite values',()=>{
 assert.throws(()=>finiteNumber(''));
 assert.throws(()=>finiteNumber('Infinity'));
 assert.throws(()=>finiteNumber('abc'));
});
test('positive validator requires strictly positive values',()=>{
 assert.equal(positiveNumber('0.25'),0.25);
 assert.throws(()=>positiveNumber(0));
 assert.throws(()=>positiveNumber(-1));
});
test('bounded validator enforces inclusive bounds',()=>{
 assert.equal(boundedNumber(100,0,100),100);
 assert.throws(()=>boundedNumber(-1,0,100));
 assert.throws(()=>boundedNumber(101,0,100));
});
test('integer validator rejects fractions',()=>{
 assert.equal(integerNumber('12'),12);
 assert.throws(()=>integerNumber('12.2'));
});
test('required text trims and rejects blank values',()=>{
 assert.equal(requiredText('  ring  '),'ring');
 assert.throws(()=>requiredText('   '));
 assert.throws(()=>requiredText(null));
});
test('numeric validator accepts standard decimal and exponent notation',()=>{
 assert.equal(finiteNumber(' +12,5 '),12.5);
 assert.equal(finiteNumber('1.25e2'),125);
 assert.equal(finiteNumber('-.5'),-0.5);
 assert.equal(finiteNumber('2.'),2);
});
test('numeric validator rejects non-decimal coercion and ambiguous separators',()=>{
 for (const value of ['0x10','0b11','1,2.3','1,2,3','1 2',true,false,[],{},new Number(2)]) {
  assert.throws(()=>finiteNumber(value),undefined,String(value));
 }
});
