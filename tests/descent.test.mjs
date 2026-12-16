import test from 'node:test';import assert from 'node:assert/strict';import {SCALES,sampleJourney,seeded} from '../src/descent/scales.js';
test('descent covers every scale and clamps invalid progress',()=>{assert.equal(SCALES.length,9);assert.equal(sampleJourney(-1).index,0);assert.equal(sampleJourney(1).index,8);assert.equal(sampleJourney(NaN).index,0);for(let i=0;i<9;i++)assert.equal(sampleJourney(i/8).index,i);});
test('transition is continuous at world boundaries',()=>{for(let i=1;i<9;i++){const before=sampleJourney(i/8-1e-8),after=sampleJourney(i/8);assert.ok(before.blend>.999999);assert.equal(before.next,after.index);assert.equal(after.blend,0);}});
test('deterministic geometry generation',()=>{const a=seeded(28),b=seeded(28);for(let i=0;i<100;i++)assert.equal(a(),b());});
