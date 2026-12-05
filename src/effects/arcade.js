import * as T from 'three';
import {groundHeight,wrap} from '../model.js';
export class ArcadeEffects{
 constructor(scene){
  this.root=new T.Group();scene.add(this.root);this.capacity=96;this.next=0;this.particles=Array.from({length:this.capacity},()=>({life:0,x:0,y:0,z:0,vx:0,vz:0}));
  this.mesh=new T.InstancedMesh(new T.SphereGeometry(.5,7,5),new T.MeshBasicMaterial({color:0xe5ded0,transparent:true,opacity:.32,depthWrite:false}),this.capacity);this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);this.mesh.frustumCulled=false;this.root.add(this.mesh);this.dummy=new T.Object3D();
  this.marks=new T.InstancedMesh(new T.PlaneGeometry(.14,.6),new T.MeshBasicMaterial({color:0x323d40,transparent:true,opacity:.44,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),192);this.root.add(this.marks);this.markNext=0;this.marks.count=0;this.previous=null;this.lastEmit=0;
 }
 update(s,dt,reduced=false){
  const c=s.car,slip=Math.abs(wrap(c.yaw-c.travelYaw)),drift=slip>.10&&Math.abs(c.v)>10&&!c.airborne;
  if(!reduced&&(drift||s.boost>0)&&s.elapsed-this.lastEmit>.045){this.lastEmit=s.elapsed;for(const side of [-1,1]){const x=c.x-Math.sin(c.yaw)*1.45+Math.cos(c.yaw)*side*.9,z=c.z+Math.cos(c.yaw)*1.45+Math.sin(c.yaw)*side*.9,p=this.particles[this.next++%this.capacity];Object.assign(p,{life:1,x,z,y:c.y+.26,vx:side*.8-Math.sin(c.yaw)*2,vz:Math.cos(c.yaw)*2});if(drift){this.dummy.position.set(x,groundHeight(x,z)+.035,z);this.dummy.rotation.set(-Math.PI/2,0,c.yaw);this.dummy.scale.set(1,1,1);this.dummy.updateMatrix();this.marks.setMatrixAt(this.markNext++%192,this.dummy.matrix);this.marks.count=Math.min(192,this.markNext);this.marks.instanceMatrix.needsUpdate=true;}}}
  this.particles.forEach((p,i)=>{p.life=Math.max(0,p.life-dt*.8);p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=dt*.45;this.dummy.position.set(p.x,p.y,p.z);this.dummy.rotation.set(0,0,0);this.dummy.scale.setScalar(reduced?0:(1-p.life)*1.7*p.life);this.dummy.updateMatrix();this.mesh.setMatrixAt(i,this.dummy.matrix);});this.mesh.instanceMatrix.needsUpdate=true;
 }
 reset(){this.marks.count=0;this.markNext=0;this.particles.forEach(p=>p.life=0);}
 dispose(){for(const o of [this.mesh,this.marks]){o.geometry.dispose();o.material.dispose();}this.root.removeFromParent();}
}
