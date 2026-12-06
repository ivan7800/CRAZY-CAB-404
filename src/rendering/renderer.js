import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js';
import {FrameTiming} from './timing.js';
import {Resources,disposeTree} from './resources.js';
import {MaterialLibrary} from '../materials/library.js';
import {furnishPavilion} from '../environment/pavilion.js';
import {buildCity} from '../environment/city.js';
import {atmosphere} from './atmosphere.js';
import {buildPerson,animatePerson} from '../characters/people.js';
import {ArcadeEffects} from '../effects/arcade.js';
import {VisualEvents} from './state-adapter.js';
import {customerProfile} from '../customers.js';
import {buildTraffic} from '../vehicles/models.js';
import {groundHeight,markerIds,markerColor,STOPS,blocked,wrap} from '../model.js';
import {SIGNALS,signalGreen} from '../traffic.js';

export class RemasteredRenderer{
 constructor(canvas){
  this.canvas=canvas;this.gpu=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});this.gpu.info.autoReset=false;this.gpu.setClearColor(0xa6cfd1);this.gpu.outputColorSpace=T.SRGBColorSpace;this.gpu.toneMapping=T.ACESFilmicToneMapping;this.gpu.toneMappingExposure=1.05;this.gpu.shadowMap.enabled=true;this.gpu.shadowMap.type=T.PCFSoftShadowMap;
  this.timing=new FrameTiming(this.gpu.getContext());this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(59,1,.15,1600);this.library=new MaterialLibrary();this.resources=new Resources();this.atmosphere=atmosphere(this.scene,this.gpu);this.city=buildCity(this.library);this.scene.add(this.city);this.actorRoot=new T.Group();this.scene.add(this.actorRoot);this.effects=new ArcadeEffects(this.actorRoot);this.player=null;this.driver=null;this.carPool=new Map();this.people=new Map();this.markerPool=new Map();this.signalPool=[];this.quality={ratio:1,range:155,detail:.7,shadows:1024};this.scale=1;this.slow=0;this.good=0;this.frameCount=0;this.disposed=false;this.frustum=new T.Frustum();this.viewMatrix=new T.Matrix4();this.bound=new T.Sphere();this.lastCull=-100;
  this.showroom=new T.Group();this.scene.add(this.showroom);this.showroom.visible=false;
  const stage=new T.Mesh(new T.CylinderGeometry(5.2,5.5,.4,64),this.library.material(0xede0c4));stage.position.y=-.2;stage.receiveShadow=true;this.showroom.add(stage);const plinth=new T.Mesh(new T.CylinderGeometry(5.5,5.1,1.3,64),this.library.material(0xa6b8ad));plinth.position.y=-.85;plinth.receiveShadow=true;this.showroom.add(plinth);
  const ring=new T.Mesh(new T.TorusGeometry(5.0,.045,5,80),this.library.material(0xf6bf46,'metal'));ring.rotation.x=Math.PI/2;ring.position.y=.02;this.showroom.add(ring);
  const label=new T.Mesh(new T.PlaneGeometry(3.2,.72),this.library.sign('PALM BAY / 404'));label.rotation.x=-Math.PI/2;label.position.set(0,.015,3.8);this.showroom.add(label);
  furnishPavilion(this.showroom,this.library);this.orbitAngle=0;
  this.showroom.position.set(0,0,270);
  this.garageCar=null;this.time=0;this._resize=[0,0,0];this.buildSignals();
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const sc=shadowCanvas.getContext('2d'),sg=sc.createRadialGradient(32,32,5,32,32,31);sg.addColorStop(0,'#102b3d77');sg.addColorStop(.55,'#102b3d44');sg.addColorStop(1,'#102b3d00');sc.fillStyle=sg;sc.fillRect(0,0,64,64);const shadowTexture=new T.CanvasTexture(shadowCanvas),shadowMaterial=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  this.contactShadows=new T.InstancedMesh(new T.PlaneGeometry(1,1),shadowMaterial,25);this.contactShadows.frustumCulled=false;this.actorRoot.add(this.contactShadows);this.shadowDummy=new T.Object3D();
  const garageShadow=new T.Mesh(this.contactShadows.geometry,shadowMaterial);garageShadow.rotation.x=-Math.PI/2;garageShadow.scale.set(3.1,5.5,1);garageShadow.position.y=.018;this.showroom.add(garageShadow);
  this.farBody=new T.InstancedMesh(new T.CapsuleGeometry(.20,.80,2,6),this.library.material(0xffffff),96);this.farHead=new T.InstancedMesh(new T.SphereGeometry(.18,7,5),this.library.material(0xffffff),96);this.farBody.frustumCulled=this.farHead.frustumCulled=false;this.actorRoot.add(this.farBody,this.farHead);this.farBody.count=this.farHead.count=0;this.actorColor=new T.Color();
  this.events=new VisualEvents();this.transfers=[];this.transferIndex=0;this.shake=0;
 }
 async selectDriver(id){
  if(this.driver===id)return;this.driver=id;const model=await this.resources.load(id);if(this.disposed||this.driver!==id)return;
  const rider=this.people.get('rider');if(rider&&rider.parent!==this.actorRoot)this.actorRoot.add(rider);this.player?.removeFromParent();this.garageCar?.removeFromParent();this.player=model;this.readyDriver=id;this.actorRoot.add(model);this.garageCar=model.clone(true);
  this.axles=[];this.steering=[];this.stopLenses=new Set();this.door=null;
  model.traverse(o=>{if(/^wheel(?:_?\d+)?$/.test(o.name))this.axles.push(o);if(o.name.startsWith('front_'))this.steering.push(o);if(o.material?.name==='stop_lens')this.stopLenses.add(o.material);if(o.name==='door_right')this.door=o;});this.garageCar.position.y=.03;this.showroom.add(this.garageCar);
 }
 buildSignals(){
  const posts=[],housing=[],lamps=[];
  this.signalPool=[];
  for(const p of SIGNALS)for(const axis of ['x','z']){
   const x=p.x+(axis==='z'?8:-8),z=p.z+(axis==='z'?-8:8),ground=groundHeight(x,z);
   const mount=(height,dz=0)=>new T.Matrix4().makeTranslation(x,ground+height,z+dz);
   posts.push(mount(1.9));housing.push(mount(3.7));lamps.push(mount(3.97,-.18),mount(3.52,-.18));
   this.signalPool.push({p,axis,x,z});
  }
  const install=(geometry,material,matrices)=>{
   const mesh=new T.InstancedMesh(geometry,material,matrices.length);
   matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();
   this.actorRoot.add(mesh);return mesh;
  };
  this.signalPosts=install(new T.CylinderGeometry(.075,.10,3.8,7),this.library.material(0x315563,'metal'),posts);
  this.signalBoxes=install(new T.BoxGeometry(.37,.95,.32),this.library.material(0x264651),housing);
  this.signalLamps=install(new T.SphereGeometry(.12,7,5),new T.MeshBasicMaterial({color:0xffffff}),lamps);
  this.signalGeometry={posts,housing,lamps};
  this.signalColors=[0xf05a42,0x4fe0a2,0x354348].map(c=>new T.Color(c));
 }
 updateSignals(car,time){
  let n=0;const {posts,housing,lamps}=this.signalGeometry,[red,green,dim]=this.signalColors;
  for(let i=0;i<this.signalPool.length;i++){
   const {p,axis,x,z}=this.signalPool[i];if(Math.hypot(x-car.x,z-car.z)>this.quality.range)continue;
   const go=signalGreen(p.x,p.z,axis,time);
   this.signalPosts.setMatrixAt(n,posts[i]);this.signalBoxes.setMatrixAt(n,housing[i]);
   this.signalLamps.setMatrixAt(2*n,lamps[2*i]);this.signalLamps.setMatrixAt(2*n+1,lamps[2*i+1]);
   this.signalLamps.setColorAt(2*n,go?dim:red);this.signalLamps.setColorAt(2*n+1,go?green:dim);n++;
  }
  this.signalPosts.count=this.signalBoxes.count=n;this.signalLamps.count=2*n;
  for(const mesh of [this.signalPosts,this.signalBoxes,this.signalLamps])mesh.instanceMatrix.needsUpdate=true;
  if(this.signalLamps.instanceColor)this.signalLamps.instanceColor.needsUpdate=true;
 }
 vehicle(s,dt){
  const c=s.car;if(this.player){this.player.position.set(c.x,c.y+.03,c.z);this.player.rotation.set(c.pitch,-c.yaw,c.roll,'YXZ');let steer=wrap(c.yaw-c.travelYaw);for(const o of this.axles)o.rotation.x-=c.v*dt/.405;
   for(const axle of this.steering)axle.rotation.y=-(steer*.6+wrap(c.yaw-(this.previousYaw??c.yaw))*10);
   const braking=dt>0&&c.v>0&&(this.lastSpeed-c.v)/dt>4;
   for(const lens of this.stopLenses)lens.emissiveIntensity=braking?1.7:.18;
   const transfer=this.transfers.at(-1),progress=transfer?(s.elapsed-transfer.start)/transfer.duration:1;
   if(this.door)this.door.rotation.y=Math.abs(c.v)<2&&progress>=0&&progress<=1?Math.sin(progress*Math.PI)*1.03:0;
   this.lastSpeed=c.v;this.previousYaw=c.yaw;}
  const shadow=(i,x,z,yaw,visible=true)=>{this.shadowDummy.position.set(x,groundHeight(x,z)+.026,z);this.shadowDummy.rotation.set(-Math.PI/2,0,yaw);this.shadowDummy.scale.set(visible?3:0,visible?5.4:0,1);this.shadowDummy.updateMatrix();this.contactShadows.setMatrixAt(i,this.shadowDummy.matrix);};shadow(0,c.x,c.z,c.yaw);
  const radius=this.quality.range*.65;
  for(const t of s.traffic){const distance=Math.hypot(t.x-c.x,t.z-c.z),near=distance<Math.min(49,radius*.65),key=t.id*2+Number(near);
   this.carPool.get(t.id*2+Number(!near))?.removeFromParent();
   shadow(t.id+1,t.x,t.z,t.yaw,distance<radius);
   let car=this.carPool.get(key);
   if(distance>=radius){if(car)car.visible=false;continue;}
   if(!car){car=buildTraffic(t.kind,parseInt(t.color,16),this.library,t.id,!near);car.scale.setScalar(t.kind==='van'?.98:.92);this.carPool.set(key,car);}
   if(!car.parent)this.actorRoot.add(car);car.visible=true;car.position.set(t.x,groundHeight(t.x,t.z),t.z);car.rotation.y=-t.yaw;
   if(near)for(const o of car.children)if(o.name==='wheel')o.rotation.x-=t.speed*dt/.37;
  }this.contactShadows.instanceMatrix.needsUpdate=true;
 }
 person(key,p,t,waiting=false){
  const distance=Math.hypot(p.x-this.detailOrigin.x,p.z-this.detailOrigin.z),threshold=this.quality.detail<.5?24:this.quality.detail<.9?35:50;
  if(distance>threshold){const i=this.farBody.count;if(i>=96)return;const y=groundHeight(p.x,p.z);for(const [mesh,height] of [[this.farBody,.92],[this.farHead,1.58]]){this.shadowDummy.position.set(p.x,y+height,p.z);this.shadowDummy.rotation.set(0,0,0);this.shadowDummy.scale.setScalar(1);this.shadowDummy.updateMatrix();mesh.setMatrixAt(i,this.shadowDummy.matrix);this.actorColor.set(mesh===this.farBody?'#'+(p.shirt||'df8b60'):['#b27b55','#ebbb93','#89583e','#d99770'][(p.id||0)%4]);mesh.setColorAt(i,this.actorColor);mesh.count=i+1;}return;}
  let person=this.people.get(key);if(!person){person=buildPerson(p.id||0,parseInt(p.shirt||'df8b60',16));this.people.set(key,person);this.actorRoot.add(person);}person.visible=true;if(p.shirt)person.userData.cloth.color.set('#'+p.shirt);person.scale.setScalar(person.userData.baseScale);person.position.set(p.x,groundHeight(p.x,p.z)+.15,p.z);person.rotation.y=p.dir===-1?-Math.PI/2:Math.PI/2;animatePerson(person,p.walk||0,waiting,p.alert>0,t);return person;
 }
 actors(s){
  const c=s.car;this.detailOrigin=c;this.farBody.count=this.farHead.count=0;for(const p of this.people.values())p.visible=false;
  const range=Math.min(this.quality.range*.40,this.quality.detail>.8?65:45);
  for(const p of s.pedestrians)if(Math.hypot(p.x-c.x,p.z-c.z)<range)this.person('ped:'+p.id,p,s.elapsed);
  this.updateSignals(c,s.elapsed);
  for(const m of this.markerPool.values())m.visible=false;
  for(const id of markerIds(s)){
   const p=STOPS[id];if(Math.hypot(p.x-c.x,p.z-c.z)>this.quality.range)continue;
   let group=this.markerPool.get(id);if(!group){group=new T.Group();const mat=new T.MeshBasicMaterial({color:'#'+markerColor(s,id)}),ring=new T.Mesh(new T.RingGeometry(3.9,4.2,40),mat);ring.rotation.x=-Math.PI/2;ring.position.y=.23;group.add(ring);const diamond=new T.Mesh(new T.OctahedronGeometry(.55),mat);diamond.position.y=3.7;group.add(diamond);this.actorRoot.add(group);this.markerPool.set(id,group);}
   group.visible=true;group.position.set(p.x,groundHeight(p.x,p.z),p.z);group.children[1].position.y=3.7+Math.sin(s.elapsed*3)*.18;for(const mesh of group.children)mesh.material.color.set('#'+markerColor(s,id));
   if(!s.job&&!s.challenge)this.person('fare:'+id,{...p,id,shirt:markerColor(s,id),walk:0,dir:1},s.elapsed,true);
  }
  if(s.job&&this.player&&!this.transfers.some(t=>t.type==='pickup'&&s.elapsed-t.start<t.duration)){const rider=this.person('rider',{id:s.job.from,x:c.x,z:c.z,shirt:customerProfile(s.job.profile).color,walk:0,dir:1},s.elapsed);if(rider){this.player.add(rider);rider.position.set(.42,.56,.63);rider.rotation.set(0,0,0);rider.scale.setScalar(.5);for(let i=0;i<4;i++)rider.userData.limbs[i].rotation.set(i%2?.4:Math.PI/2,0,0);}}
  this.transfers=this.transfers.filter(p=>s.elapsed-p.start<p.duration);
  for(const transfer of this.transfers){
   const t=Math.max(0,Math.min(1,(s.elapsed-transfer.start)/transfer.duration)),pick=transfer.type==='pickup',door={x:c.x+Math.cos(c.yaw)*1.1,z:c.z+Math.sin(c.yaw)*1.1};
   const start=pick?STOPS[transfer.from]:transfer.door,end=pick?door:transfer.end;
   const x=start.x+(end.x-start.x)*t,z=start.z+(end.z-start.z)*t,person=this.person('transfer:'+transfer.slot,{id:transfer.from,shirt:customerProfile(transfer.profile).color,x,z,walk:t*14,dir:end.x<start.x?-1:1},s.elapsed);
   if(person){if(pick)person.scale.setScalar(person.userData.baseScale*(1-Math.max(0,(t-.73)/.27)));else if(t>.18&&t<.62){person.userData.limbs[1].rotation.z=2.3;person.userData.limbs[3].rotation.z=-2.3;}}
  }
  for(const mesh of [this.farBody,this.farHead]){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
 }
 visualEvents(s,reduced){
  const events=this.events.read(s),c=s.car;
  for(const e of events){if(e.type==='pickup'||e.type==='delivery'){
   const door={x:c.x+Math.cos(c.yaw)*1.1,z:c.z+Math.sin(c.yaw)*1.1},stop=STOPS[e.to],vertical=Math.abs(stop.x/58-Math.round(stop.x/58))<.01;
   this.transfers.push({...e,slot:this.transferIndex++%4,start:s.elapsed,duration:e.type==='pickup'?.8:2.2,door,end:{x:door.x+(vertical?7:0),z:door.z+(vertical?0:7)}});if(this.transfers.length>4)this.transfers.shift();
  }
  if((e.type==='collision'||e.type==='landing')&&!reduced)this.shake=.075;
  }
  this.effects.events(events,s,reduced);
 }
 resize(){const w=this.canvas.clientWidth,h=this.canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,this.quality.ratio||1)*this.scale;if(w!==this._resize[0]||h!==this._resize[1]||Math.abs(ratio-this._resize[2])>.01){this._resize=[w,h,ratio];this.gpu.setPixelRatio(ratio);this.gpu.setSize(w,h,false);this.camera.aspect=w/Math.max(1,h);this.camera.updateProjectionMatrix();}}
 frame(s,{eye,at,fov=59,dt=.016,garage=false,reduced=false,reduceFlashes=false}={}){
  if(this.disposed)return;this.selectDriver(s.driver.id).catch(e=>{this.loadError=e.message;});this.resize();this.time+=Math.min(.1,dt);this.atmosphere.update(this.time);this.actorRoot.visible=!garage;this.city.visible=!garage;this.showroom.visible=garage;
  const shadow=this.quality.shadows??1024;if(this.shadowEnabled!==(shadow>0)){this.shadowEnabled=shadow>0;this.gpu.shadowMap.enabled=this.shadowEnabled;const materials=new Set(this.library.materials.values());for(const model of this.resources.models.values())model.traverse(o=>{for(const m of [o.material].flat().filter(Boolean))materials.add(m);});this.scene.traverse(o=>{for(const m of [o.material].flat().filter(Boolean))materials.add(m);});for(const material of materials)material.needsUpdate=true;}const sun=this.atmosphere.light;if(shadow&&sun.shadow.mapSize.x!==shadow){sun.shadow.mapSize.set(shadow,shadow);sun.shadow.map?.dispose();sun.shadow.map=null;}
  if(garage){
   const portrait=this.camera.aspect<1.1,t=this.time*.13;if(this.garageCar)this.garageCar.rotation.y=3.30+this.orbitAngle+(reduced?0:Math.sin(t)*.055);
   const e=portrait?[10.5,5.8,280.5]:[6.1,3.6,277.0],look=portrait?[0,-2.3,270]:[-2.8,.65,270];this.camera.position.fromArray(e);this.camera.lookAt(...look);this.camera.fov=portrait?48:44;this.camera.updateProjectionMatrix();sun.position.set(-40,65,240);sun.target.position.set(0,0,270);
  }else{
   this.visualEvents(s,reduced||reduceFlashes);this.vehicle(s,dt);this.actors(s);this.effects.update(s,dt,reduced||reduceFlashes);
   const c=s.car,anchor=new T.Vector3(c.x,c.y+2,c.z),desired=new T.Vector3(...eye);let safe=desired.clone();
   // Conservative sweep against the original solid-block predicate, from the car.
   for(let i=1;i<=24;i++){let p=anchor.clone().lerp(desired,i/24);if(blocked(p.x,p.z,.12)){safe=anchor.clone().lerp(desired,Math.max(0,i-2)/24);safe.y=Math.max(safe.y,c.y+2.7);break;}}
   this.shake*=Math.exp(-dt*12);if(!reduced)safe.y+=Math.sin(s.elapsed*43)*this.shake;this.camera.position.copy(safe);this.camera.lookAt(...at);if(!reduced)this.camera.rotateZ(-c.roll*.12);this.camera.fov=reduced?59:fov;this.camera.updateProjectionMatrix();sun.position.set(c.x-45,c.y+65,c.z-30);sun.target.position.set(c.x,c.y,c.z);
  }
  if(!garage&&(this.frameCount-this.lastCull>3)){this.lastCull=this.frameCount;this.camera.updateMatrixWorld();this.viewMatrix.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse);this.frustum.setFromProjectionMatrix(this.viewMatrix);for(const batch of this.city.userData.batches){let n=0;for(let i=0;i<batch.list.length;i++){const bound=batch.bounds[i],d=bound.center.distanceTo(this.camera.position);if(d>this.quality.range+bound.radius||bound.radius<.25&&d>55)continue;this.bound.center.copy(bound.center);this.bound.radius=bound.radius;if(!this.frustum.intersectsSphere(this.bound))continue;batch.mesh.setMatrixAt(n++,batch.list[i]);}batch.mesh.count=n;batch.mesh.instanceMatrix.needsUpdate=true;}}
  this.atmosphere.sky.position.copy(this.camera.position);this.gpu.info.reset();const before=performance.now(),timed=this.timing.begin(before);try{
  if(this.quality.shadows>=1024){
   if(!this.composer){
    this.composer=new EffectComposer(this.gpu);this.composer.addPass(new RenderPass(this.scene,this.camera));
    this.ao=new SSAOPass(this.scene,this.camera,1,1,16);this.ao.kernelRadius=1.15;this.ao.minDistance=.00008;this.ao.maxDistance=.0025;
    const renderAO=this.ao.render.bind(this.ao);this.ao.render=(renderer,...args)=>{const update=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;try{return renderAO(renderer,...args);}finally{renderer.shadowMap.autoUpdate=update;}};
    this.composer.addPass(this.ao);this.bloom=new UnrealBloomPass(new T.Vector2(1,1),.16,.22,1.35);this.composer.addPass(this.bloom);this.fxaa=new ShaderPass(FXAAShader);this.composer.addPass(this.fxaa);this.composer.addPass(new OutputPass());
   }
   this.bloom.enabled=this.quality.shadows===2048&&!reduceFlashes;
   const size=this._resize.join(':');if(this.composerSize!==size){this.composerSize=size;this.composer.setPixelRatio(this._resize[2]);this.composer.setSize(this._resize[0],this._resize[1]);this.ao.setSize(Math.max(1,Math.floor(this._resize[0]*this._resize[2]*.5)),Math.max(1,Math.floor(this._resize[1]*this._resize[2]*.5)));this.fxaa.material.uniforms.resolution.value.set(1/(this._resize[0]*this._resize[2]),1/(this._resize[1]*this._resize[2]));}
   this.composer.render(dt);
  }else this.gpu.render(this.scene,this.camera);
  }finally{this.timing.end(timed);}
  const ms=performance.now()-before;this.frameCount++;
  // Bounded resolution adaptation only; simulation and game time are untouched.
  if(!garage){this.slow=ms>30?this.slow+1:Math.max(0,this.slow-1);this.good=ms<12?this.good+1:0;if(this.slow>45&&this.scale>.65){this.scale=Math.max(.65,this.scale-.1);this.slow=0;}if(this.good>240&&this.scale<1){this.scale=Math.min(1,this.scale+.05);this.good=0;}}
  this.stats={engine:'Three.js r180',calls:this.gpu.info.render.calls,triangles:this.gpu.info.render.triangles,geometries:this.gpu.info.memory.geometries,textures:this.gpu.info.memory.textures,scale:this.scale,submitMs:ms,gpuMs:this.timing.gpuMs,observedFps:this.timing.fps,frames:this.frameCount,loadError:this.loadError||null,readyDriver:this.readyDriver,shadowsEnabled:this.shadowEnabled};
 }
 reset(){this.lastCull=-100;this.effects.reset();this.events.reset();this.transfers=[];this.shake=0;this.previousYaw=null;this.lastSpeed=0;}
 // QA-only caller: reproduce the observed cold-shader/context-loss race with real WebGL.
 loseDuringCompile(){
  const gpu=this.gpu,original=gpu.render.bind(gpu);gpu.render=(...args)=>{
   gpu.render=original;const scene=new T.Scene(),geometry=new T.PlaneGeometry(1,1),material=new T.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.123,.456,.789,1.);}'});scene.add(new T.Mesh(geometry,material));
   gpu.getContext().getExtension('WEBGL_lose_context')?.loseContext();try{gpu.compile(scene,this.camera);}finally{geometry.dispose();material.dispose();}return original(...args);
  };
 }
 dispose(){if(this.disposed)return;this.disposed=true;this.timing.dispose();if(this.composer){for(const pass of this.composer.passes)pass.dispose?.();this.composer.dispose();}for(const car of this.carPool.values())this.actorRoot.add(car);this.effects.dispose();this.resources.dispose();this.atmosphere.dispose();disposeTree(this.scene);this.library.dispose();this.gpu.dispose();}
}
