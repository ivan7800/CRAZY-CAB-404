import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildCab,TAXI_STYLES} from '../src/vehicles/models.js';
import {Resources} from '../src/rendering/resources.js';
import {buildPerson,animatePerson} from '../src/characters/people.js';
import {CAB_QUALITY,fixedSteps,drawDeadline,readPad} from '../src/performance.js';
import {create} from '../src/model.js';
import {Box3} from 'three';
import {frondGeometry} from '../src/environment/city.js';

test('four original GLB models load asynchronously, share cached geometry and retain articulations',async()=>{
 const resources=new Resources();
 for(const id of Object.keys(TAXI_STYLES)){
  const [a,b]=await Promise.all([resources.load(id),resources.load(id)]);
  assert.notEqual(a,b);const wheels=[];a.traverse(o=>{if(o.name.startsWith('wheel'))wheels.push(o);if(o.isMesh){assert.ok(o.geometry.attributes.position.count>0);assert.ok(Array.from(o.geometry.attributes.position.array).every(Number.isFinite));}});assert.equal(wheels.length,4);
  const box=new Box3().setFromObject(a);assert.ok(box.max.z-box.min.z<5.2);assert.ok(box.max.x-box.min.x<2.6);assert.ok(box.min.y>-.1);
  assert.equal(resources.models.size,Object.keys(TAXI_STYLES).indexOf(id)+1);
 }
 resources.dispose();assert.equal(resources.models.size,0);await assert.rejects(resources.load('mara'));
});
test('taxi silhouette and body dimensions differ without changing persisted driver identities',()=>{
 const lengths=new Set(),heights=new Set();for(const id of Object.keys(TAXI_STYLES)){const cab=buildCab(id);const b=new Box3().setFromObject(cab);lengths.add((b.max.z-b.min.z).toFixed(2));heights.add((b.max.y-b.min.y).toFixed(2));assert.equal(create('free',id).driver.id,id);}
 assert.equal(lengths.size,4);assert.ok(heights.size>=3);
});
test('characters have articulated gait, a wave and evasive poses',()=>{
 const p=buildPerson(1);animatePerson(p,1,false,false,0);const walk=p.userData.limbs.map(o=>o.rotation.x);assert.ok(walk[0]*walk[2]<0);animatePerson(p,0,true,false,1);assert.ok(p.userData.limbs[3].rotation.z< -2);animatePerson(p,0,false,true,0);assert.ok(p.userData.limbs[1].rotation.z>.5);
});
test('all four quality profiles have explicit bounded shadow budgets and 120 Hz keeps fixed simulation',()=>{
 assert.deepEqual(Object.keys(CAB_QUALITY),['low','medium','high','ultra']);assert.equal(CAB_QUALITY.low.shadows,0);assert.equal(CAB_QUALITY.ultra.shadows,2048);
 let acc=0,count=0,deadline=-Infinity,draws=0;for(let i=0;i<1200;i++){const f=fixedSteps(acc,1/120);acc=f.remainder;count+=f.count;const d=drawDeadline(i*1000/120,deadline,120);deadline=d.next;if(d.draw)draws++;}assert.equal(count,600);assert.equal(draws,1200);
});
test('bundled distribution contains Three.js locally, original GLBs and no legacy render path',async()=>{
 const meta=JSON.parse(await readFile('dist/build.json'));assert.equal(meta.three,'0.180.0');assert.ok(meta.inputs.includes('src/rendering/renderer.js'));assert.ok(!meta.inputs.includes('src/world.js'));assert.ok(!meta.inputs.includes('src/gl.js'));
 const html=await readFile('CRAZY-CAB-404.html','utf8');assert.ok(!html.includes('src="dist/game.js"'));assert.ok(!html.includes('type="module"'));assert.ok(html.includes('Three.js authors'));
 for(const id of Object.keys(TAXI_STYLES)){const b=await readFile(`assets/models/${id}.glb`);assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.byteLength);}
});

test('menu navigation reads vertical stick, d-pad and back without changing throttle',()=>{
 const buttons=Array.from({length:16},()=>({value:0}));buttons[1].value=1;buttons[7].value=.4;let p=readPad([{connected:true,axes:[0,.9],buttons}]);assert.equal(p.nav,1);assert.equal(p.throttle,.4);assert.ok(p.back);buttons[12].value=1;p=readPad([{connected:true,axes:[0,0],buttons}]);assert.equal(p.nav,-1);
});

test('curved palm leaves have finite outward lighting normals',()=>{const g=frondGeometry(),n=g.attributes.normal;assert.ok(Array.from(n.array).every(Number.isFinite));assert.ok(n.getY(15)>.6);assert.ok(Math.hypot(n.getX(15),n.getY(15),n.getZ(15))>.99);g.dispose();});

test('Blue Rocket driver fits beneath the low sports roof',()=>{const c=buildCab('nico'),driver=c.getObjectByName('driver'),b=new Box3().setFromObject(driver);assert.ok(driver);assert.ok(b.max.y<TAXI_STYLES.nico.roof-.01);});
