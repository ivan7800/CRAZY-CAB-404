import * as T from 'three';
import {groundHeight,wrap} from '../model.js';
export class ArcadeEffects{
 constructor(scene){
  this.root=new T.Group();scene.add(this.root);this.capacity=96;this.next=0;this.particles=Array.from({length:this.capacity},()=>({life:0,x:0,y:0,z:0,vx:0,vz:0}));
  this.mesh=new T.InstancedMesh(new T.SphereGeometry(.5,7,5),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.40,depthWrite:false}),this.capacity);this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);this.mesh.frustumCulled=false;this.root.add(this.mesh);this.dummy=new T.Object3D();this.color=new T.Color();
  this.marks=new T.InstancedMesh(new T.PlaneGeometry(.14,.6),new T.MeshBasicMaterial({color:0x323d40,transparent:true,opacity:.44,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),192);this.root.add(this.marks);this.markNext=0;this.marks.count=0;this.previous=null;this.lastEmit=0;
 }
 events(events,s,reduced){
  if(reduced)return;const c=s.car;
  for(const event of events){const kind=event.type;if(!['collision','landing','delivery','jump'].includes(kind))continue;const count=kind==='delivery'?24:kind==='collision'?10:14;
   for(let i=0;i<count;i++){const a=i*Math.PI*2/count+Math.sin(i*3.1),speed=kind==='collision'?3.5:kind==='delivery'?2.4:1.9,p=this.particles[this.next++%this.capacity];Object.assign(p,{life:1,kind,x:c.x,y:c.y+.55,z:c.z,vx:Math.cos(a)*speed,vz:Math.sin(a)*speed,vy:kind==='delivery'?2.5+(i%3)*.6:kind==='collision'?1.1:.7,color:kind==='delivery'?[0xffc94a,0x6edcc2,0xf18a71,0xffefd0][i%4]:kind==='collision'?0xffd47c:0xd9cdb6,rotation:a});}
  }
 }
 update(s,dt,reduced=false){
  const c=s.car,slip=Math.abs(wrap(c.yaw-c.travelYaw)),drift=slip>.10&&Math.abs(c.v)>10&&!c.airborne;
  if(!reduced&&(drift||s.boost>0)&&s.elapsed-this.lastEmit>.045){this.lastEmit=s.elapsed;for(const side of [-1,1]){const x=c.x-Math.sin(c.yaw)*1.45+Math.cos(c.yaw)*side*.9,z=c.z+Math.cos(c.yaw)*1.45+Math.sin(c.yaw)*side*.9,p=this.particles[this.next++%this.capacity];Object.assign(p,{life:1,x,z,y:c.y+.26,vx:side*.8-Math.sin(c.yaw)*2,vz:Math.cos(c.yaw)*2,vy:.45,kind:s.boost>0?'turbo':'smoke',color:s.boost>0?0xffd46b:0xe5ded0,rotation:c.yaw});if(drift){this.dummy.position.set(x,groundHeight(x,z)+.035,z);this.dummy.rotation.set(-Math.PI/2,0,c.yaw);this.dummy.scale.set(1,1,1);this.dummy.updateMatrix();this.marks.setMatrixAt(this.markNext++%192,this.dummy.matrix);this.marks.count=Math.min(192,this.markNext);this.marks.instanceMatrix.needsUpdate=true;}}}
  this.particles.forEach((p,i)=>{p.life=Math.max(0,p.life-dt*(p.kind==='collision'?1.8:.8));p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=dt*(p.vy||0);if(p.kind==='delivery'||p.kind==='collision')p.vy-=dt*4;
   this.dummy.position.set(p.x,p.y,p.z);this.dummy.rotation.set(0,-(p.rotation||0),p.kind==='delivery'?p.life*8:0);let size=reduced?0:(1-p.life)*1.7*p.life;
   if(p.kind==='turbo')this.dummy.scale.set(.12*p.life,.10*p.life,1.5*p.life);else if(p.kind==='delivery'||p.kind==='collision')this.dummy.scale.set(.14*p.life,.06*p.life,.22*p.life);else this.dummy.scale.setScalar(size);
   this.dummy.updateMatrix();this.mesh.setMatrixAt(i,this.dummy.matrix);this.color.setHex(p.color||0xe5ded0);this.mesh.setColorAt(i,this.color);});this.mesh.instanceMatrix.needsUpdate=true;if(this.mesh.instanceColor)this.mesh.instanceColor.needsUpdate=true;
 }
 reset(){this.marks.count=0;this.markNext=0;this.particles.forEach(p=>p.life=0);}
 dispose(){for(const o of [this.mesh,this.marks]){o.geometry.dispose();o.material.dispose();}this.root.removeFromParent();}
}
