import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Resources} from '../src/rendering/resources.js';
import {buildTraffic} from '../src/vehicles/models.js';
import {architecturalMeshes} from '../src/environment/architecture.js';
import {buildPerson,animatePerson} from '../src/characters/people.js';
test('distributed taxis retain UVs, shaped body, door pivots and emissive stop lenses',async()=>{
 const assets=new Resources();
 try{
  for(const id of ['mara','nico','lola','kai']){
   const car=await assets.load(id),body=car.getObjectByName('formed_body');
   assert.ok(body.geometry.index.count>1000);
   assert.ok(car.getObjectByName('door_right').children.length);
   const lamps=[];car.traverse(o=>{if(!o.isMesh)return;assert.equal(o.geometry.attributes.position.count,o.geometry.attributes.uv.count);if(o.material.name==='stop_lens')lamps.push(o);});
   assert.ok(lamps.length>0);
  }
 }finally{assets.dispose();}
});
test('fleet variants respect traffic bounds and use fewer triangles at distance',()=>{
 const library={material:()=>new T.MeshStandardMaterial()},types=new Set();
 const triangles=m=>{let n=0;m.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;});return n;};
 for(const k of ['compact','sedan','van'])for(const i of [0,2,4]){
  const near=buildTraffic(k,0x3377aa,library,i),far=buildTraffic(k,0x3377aa,library,i,true);
  types.add(near.userData.body);assert.ok(triangles(far)<triangles(near)*.7);
  const size=new T.Box3().setFromObject(near).getSize(new T.Vector3());assert.ok(size.x<2.1&&size.z<4.8);
 }
 assert.equal(types.size,9);
});
test('GPU timer discards disjoint samples and never waits on outstanding work',async()=>{
 const {FrameTiming}=await import('../src/rendering/timing.js');
 const ext={GPU_DISJOINT_EXT:1,TIME_ELAPSED_EXT:2};let disjoint=false,ready=false,deleted=0;
 const gl={getExtension:()=>ext,getParameter:()=>disjoint,createQuery:()=>({}),beginQuery(){},endQuery(){},deleteQuery(){deleted++;},QUERY_RESULT_AVAILABLE:3,getQueryParameter:(_,id)=>id===3?ready:2e6};
 const t=new FrameTiming(gl);assert.ok(t.begin(0));t.end(true);assert.equal(t.begin(16),false);ready=true;t.begin(32);assert.equal(t.gpuMs,2);
 disjoint=true;t.begin(48);assert.equal(t.gpuMs,null);assert.equal(deleted,1);
});
test('district modules have finite normals and the walking rig bends a knee',()=>{
 for(const g of Object.values(architecturalMeshes())){assert.ok([...g.attributes.normal.array].every(Number.isFinite));g.dispose();}
 const p=buildPerson(3);animatePerson(p,Math.PI/2);assert.ok(p.userData.limbs[2].userData.joint.rotation.x<-.4);
});
