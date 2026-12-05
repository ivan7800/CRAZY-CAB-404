import test from 'node:test';
import assert from 'node:assert/strict';
import {VisualEvents} from '../src/rendering/state-adapter.js';
import {create,step,STOPS,groundHeight} from '../src/model.js';

test('real pickup and delivery produce one presentation event without changing the simulation',()=>{
 const s=create('free'),v=new VisualEvents();assert.deepEqual(v.read(s),[]);
 Object.assign(s.car,{x:0,z:-29,v:0,y:groundHeight(0,-29)});step(s,{},1/60);
 const before=JSON.stringify(s),pickup=v.read(s);assert.equal(pickup[0].type,'pickup');assert.equal(pickup[0].from,14);assert.equal(JSON.stringify(s),before);assert.deepEqual(v.read(s),[]);
 const dest=STOPS[s.job.to];Object.assign(s.car,{x:dest.x,z:dest.z,v:0,y:groundHeight(dest.x,dest.z)});step(s,{},1/60);assert.equal(s.rides,1);
 const delivery=v.read(s);assert.equal(delivery[0].type,'delivery');assert.equal(delivery[0].receipt.total,s.cash);assert.deepEqual(v.read(s),[]);
});
test('graphics events are edge triggered and a new turn does not replay old effects',()=>{
 const s=create('free'),v=new VisualEvents();v.read(s);s.car.airborne=true;s.boost=1;s.audioImpacts=1;
 assert.deepEqual(v.read(s).map(e=>e.type),['collision','jump','turbo']);assert.deepEqual(v.read(s),[]);s.car.airborne=false;assert.equal(v.read(s)[0].type,'landing');assert.deepEqual(v.read(create('free')),[]);
 v.reset();assert.deepEqual(v.read(s),[]);
});
