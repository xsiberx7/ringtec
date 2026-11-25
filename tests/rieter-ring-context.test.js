import test from "node:test";
import assert from "node:assert/strict";
import {validateRieterRingContext} from "../src/core/rieter-ring-context.js";
test("accepts a declared Rieter RING context",()=>{
 const c=validateRieterRingContext({manufacturer:"Rieter",machineFamily:"RING",model:"G 38"});
 assert.equal(c.manufacturer,"Rieter");assert.equal(c.machineFamily,"RING");
});
test("rejects other manufacturers and machine families",()=>{
 assert.throws(()=>validateRieterRingContext({manufacturer:"Other",machineFamily:"RING",model:"X"}));
 assert.throws(()=>validateRieterRingContext({manufacturer:"Rieter",machineFamily:"Rotor",model:"X"}));
 assert.throws(()=>validateRieterRingContext({manufacturer:"Rieter",machineFamily:"RING",model:""}));
});
