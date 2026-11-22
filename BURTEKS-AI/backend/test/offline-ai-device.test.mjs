import test from 'node:test';
import assert from 'node:assert/strict';
import { assessOfflineAiDevice } from '../../../src/core/offline-ai-device.mjs';

test('core app remains available for non ARM64 and AI is not confirmed', () => {
  const result = assessOfflineAiDevice({abi:'armeabi-v7a',totalRamBytes:8*1024**3,freeAppStorageBytes:5*1024**3});
  assert.equal(result.appAvailable,true);
  assert.equal(result.aiStatus,'NOT_CONFIRMED');
});
test('AI candidate requires preliminary thresholds and ARM64', () => {
  const result = assessOfflineAiDevice({abi:'arm64-v8a',totalRamBytes:8*1024**3,freeAppStorageBytes:5*1024**3,lowMemory:false});
  assert.equal(result.aiStatus,'CANDIDATE');
});
test('low-memory state disqualifies candidate without restricting app', () => {
  const result = assessOfflineAiDevice({abi:'arm64-v8a',totalRamBytes:8*1024**3,freeAppStorageBytes:5*1024**3,lowMemory:true});
  assert.equal(result.appAvailable,true);
  assert.equal(result.aiStatus,'NOT_CONFIRMED');
});
