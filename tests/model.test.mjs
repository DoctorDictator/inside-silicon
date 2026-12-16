import test from 'node:test';
import assert from 'node:assert/strict';
import { gate, GATES, binary, toggleBit, initialCPU, stepCPU, PROGRAM } from '../src/model.js';
test('truth tables',()=>{const expected={AND:[0,0,0,1],OR:[0,1,1,1],XOR:[0,1,1,0],NAND:[1,1,1,0],NOR:[1,0,0,0],XNOR:[1,0,0,1],NOT:[1,1,0,0]}; for(const g of GATES) assert.deepEqual([[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>gate(g,a,b)),expected[g]);});
test('eight bit wrapping and toggling',()=>{assert.equal(binary(256),'00000000');assert.equal(toggleBit(0,7),128);assert.equal(toggleBit(128,7),0);assert.throws(()=>toggleBit(0,8));});
test('program computes and halts without mutation',()=>{let state=initialCPU();const original=state;for(const _ of PROGRAM)state=stepCPU(state);assert.equal(state.a,15);assert.deepEqual(state.memory,[12,15,0,0]);assert.equal(state.halted,true);assert.equal(state.cycles,6);assert.deepEqual(original.memory,[0,0,0,0]);assert.equal(stepCPU(state),state);});
test('carry and zero on overflow',()=>{let s=stepCPU(initialCPU(),[{op:'LOAD',arg:255}]);s=stepCPU(s,[{op:'LOAD',arg:255},{op:'ADD',arg:1}]);assert.equal(s.a,0);assert.equal(s.zero,true);assert.equal(s.carry,true);});
test('rejects invalid memory addresses',()=>assert.throws(()=>stepCPU(initialCPU(),[{op:'STORE',arg:9}])));
