import test from 'node:test';
import assert from 'node:assert/strict';
import {validateModelArtifactInfo,createOfflineAiModelRepository} from '../../../src/core/offline-ai-model-repository.mjs';
const model={sha256:'a'.repeat(64),bytes:900_000_000,filename:'model.litertlm'};
test('model metadata validation rejects unsafe name and bad hash',()=>{
 assert.throws(()=>validateModelArtifactInfo({...model,filename:'../evil'}));
 assert.throws(()=>validateModelArtifactInfo({...model,sha256:'xyz'}));
});
test('repository install only after checksum success',async()=>{
 const calls=[];const repo=createOfflineAiModelRepository({hasSpace:async()=>true,download:async()=>({tmp:1}),verifySha256:async()=>true,atomicInstall:async()=>calls.push('install')});
 assert.equal((await repo.prepare(model)).state,'READY');assert.deepEqual(calls,['install']);
});
test('failed checksum prevents install',async()=>{
 let install=false;const repo=createOfflineAiModelRepository({hasSpace:async()=>true,download:async()=>({}),verifySha256:async()=>false,discard:async()=>{},atomicInstall:async()=>install=true});
 await assert.rejects(repo.prepare(model));assert.equal(install,false);
});
test('insufficient storage prevents download',async()=>{
 let dl=false;const repo=createOfflineAiModelRepository({hasSpace:async()=>false,download:async()=>dl=true,verifySha256:async()=>true,atomicInstall:async()=>{}});
 await assert.rejects(repo.prepare(model));assert.equal(dl,false);
});
