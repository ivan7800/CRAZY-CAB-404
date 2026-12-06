import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {architecturalMeshes,crown,landmark} from './architecture.js';
import {GRID,BLOCKS,groundHeight,LIMIT} from '../model.js';
import {RAMPS,rampHeight} from '../stunts.js';

export const DISTRICT_ART=[
 {walls:[0xf6dec0,0xeccab0,0xf4e8d2],trim:0xb76c54,accent:0x688877,label:'RIVIERA HEIGHTS'},
 {walls:[0xf1dfbc,0xf6c7ae,0xd4e8df],trim:0xf9eed2,accent:0x329b9a,label:'RIVIERA HOTEL'},
 {walls:[0xf5c990,0xe5a992,0xf0dfbb],trim:0xeee2ca,accent:0x357e89,label:'PALM RECORDS'},
 {walls:[0x638d9a,0xc3d8d1,0x9ebbc2],trim:0xd9e4dc,accent:0x214e64,label:'PACIFIC PLAZA'},
 {walls:[0xf1beae,0xeccf91,0xbeded3],trim:0xf7e5c4,accent:0xd67855,label:'SUNSET SURF'},
 {walls:[0xccbfa6,0xc1cbd0,0xe1ccac],trim:0xe9dfc5,accent:0x377c8d,label:'PALM BAY MARINA'}
];
export function frondGeometry(){
 const positions=[],indices=[];for(let i=0;i<=10;i++){let t=i/10,w=Math.pow(Math.sin(Math.PI*t),.8)*.16,zz=t*3.35,yy=Math.sin(t*Math.PI)*.52-t*t*.85;for(const side of [-1,0,1])positions.push(side*w,yy-(side? .13*Math.sin(Math.PI*t):0),zz-(i%2&&side?.08:0));}
 for(let i=0;i<10;i++)for(let side=0;side<2;side++){let a=i*3+side,b=a+1,c=a+4,d=a+3;indices.push(a,c,b,a,d,c);}
 // Split pinnae hang from the spine with gaps between the tips.
 for(let j=1;j<=9;j++)for(const side of [-1,1]){
  const t=j/11,rootY=Math.sin(t*Math.PI)*.52-t*t*.85,span=Math.sin(t*Math.PI)*.79+.1;
  const z=t*3.35,start=positions.length/3;
  positions.push(0,rootY,z,side*span*.48,rootY-.07,z+.13,side*span,rootY-.36,z+.43,side*span*.42,rootY-.17,z+.30);
  indices.push(start,start+1,start+2,start,start+2,start+3);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
class Batches{
 constructor(lib){this.lib=lib;this.groups=new Map();this.dummy=new T.Object3D();this.geo={...architecturalMeshes(),frond:frondGeometry(),box:new T.BoxGeometry(1,1,1),round:new RoundedBoxGeometry(1,1,1,1,.07),cylinder:new T.CylinderGeometry(.5,.5,1,10),cone:new T.ConeGeometry(.5,1,10),sphere:new T.SphereGeometry(.5,8,6)};}
 put(kind,color,x,y,z,w,h,d,ry=0,rx=0,rz=0,material='stone'){
  const m=color?.isMaterial?color:this.lib.material(color,material),key=kind+':'+m.uuid;let bucket=this.groups.get(key);if(!bucket){bucket={g:this.geo[kind],m,list:[]};this.groups.set(key,bucket);}
  this.dummy.position.set(x,y,z);this.dummy.rotation.set(rx,ry,rz);this.dummy.scale.set(w,h,d);this.dummy.updateMatrix();bucket.list.push(this.dummy.matrix.clone());
 }
 finish(parent){parent.userData.batches=[];for(const {g,m,list} of this.groups.values()){const mesh=new T.InstancedMesh(g,m,list.length);list.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.castShadow=!['glass','water','light'].includes(m.userData.surface)&&list.some(({elements:e})=>Math.hypot(e[4],e[5],e[6])>.55&&Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]))>.5);mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);parent.userData.batches.push({mesh,list,bounds:list.map(v=>({center:new T.Vector3().setFromMatrixPosition(v),radius:Math.hypot(v.elements[0],v.elements[1],v.elements[2],v.elements[4],v.elements[5],v.elements[6],v.elements[8],v.elements[9],v.elements[10])*.65}))});}Object.values(this.geo).forEach((g,i)=>this.lib.geometries.set('city:'+i,g));}
}
function surface(parent,lib,x,z,w,d,height,color,spacing=4,kind='stone'){
 const nx=Math.ceil(w/spacing),nz=Math.ceil(d/spacing),g=new T.PlaneGeometry(w,d,nx,nz);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){g.attributes.uv.setXY(i,(p.getX(i)+x)/8,(p.getZ(i)+z)/8);p.setXYZ(i,p.getX(i)+x,height(p.getX(i)+x,p.getZ(i)+z),p.getZ(i)+z);}g.computeVertexNormals();const mesh=new T.Mesh(g,lib.material(color,kind));mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function palm(b,x,z,variant=0){
 const y=groundHeight(x,z),h=5.8+(Math.abs(variant)%3)*.65,lean=(variant%2?1:-1)*.09;
 for(let j=0;j<5;j++){const yy=h*(j+.5)/5,xx=x-lean*yy;b.put('cylinder',j%2?0xa58057:0xb28e61,xx,y+yy,z,.32-j*.025,h/5+.04,.32-j*.025,0,0,lean,'wood');}
 const px=x-lean*h;for(let k=0;k<9;k++){const a=k*Math.PI*2/9+variant*.4;b.put('frond',k%2?0x3e8752:0x639f58,px,y+h,z,1,1,1,a,0,0,'leaf');}
 b.put('sphere',0x70834a,px,y+h-.08,z,.55,.42,.55,0,0,0,'leaf');
}
function building(b,lib,x,z,w,d,h,art,k,row){
 const base=groundHeight(x,z),lowest=Math.min(groundHeight(x,z-d/2),groundHeight(x,z+d/2)),floor=Math.max(groundHeight(x,z-d/2),groundHeight(x,z+d/2))+.18,wall=art.walls[Math.abs(k)%3],trim=art.trim,ac=art.accent;
 b.put('round',0xc2b39a,x,(lowest-.12+floor)/2,z,w+.3,floor-lowest+.12,d+.3);
 b.put('round',wall,x,floor+h/2,z,w,h,d,0,0,0,row===5?'brick':'stone');
 b.put('box',trim,x,floor+.45,z,w+.20,.60,d+.20);
 b.put('round',trim,x,floor+h+.10,z,w+.6,.30,d+.6);
 b.put('box',wall,x,floor+h+.55,z,w*.94,.8,d*.94);
 b.put('box',0xacaa96,x,floor+h+.98,z,w*.82,.06,d*.82);
 crown(b,lib,row,x,z,w,d,h,floor,k,art);
 // Four deep facades: recessed windows, sills, shutters and balconies.
 for(const side of [-1,1])for(const axis of [0,1]){
  const length=axis?d:w,count=Math.max(2,Math.floor(length/3.2)),front=(axis?x:z)+side*((axis?w:d)/2+.035);
  const P=(u,y,v)=>axis?[front+side*v,y,z+u]:[x+u,y,front+side*v];
  const entranceGround=groundHeight(axis?front:x,axis?z:front),rise=floor-entranceGround;for(let step=0;step<Math.ceil(rise/.18);step++){const yy=entranceGround+(step+1)*.18,projection=Math.min(1.05,(Math.ceil(rise/.18)-step)*.14+.12);b.put('box',trim,...P(0,yy-.09,projection/2),axis?projection:2.4,.18,axis?2.4:projection);}
  const box=(col,u,y,v,ww,hh,dd,kind='stone')=>b.put('box',col,...P(u,y,v),axis?dd:ww,hh,axis?ww:dd,0,0,0,kind);
  for(let level=0;level<Math.floor((h-2)/3.2);level++){
   let yy=floor+3.1+level*3.2;
   for(let j=0;j<count;j++){
    let u=(j-(count-1)/2)*(length-2)/count,ww=(length-2)/count*.63;
    box(trim,u,yy,0,ww+.20,1.85,.13);box(0x38677b,u,yy+.03,.075,ww,1.60,.045,'glass');box(0xc9d9cf,u,yy-.82,.20,ww+.35,.13,.40);
    if(row===0){for(let q of [-1,1])box(ac,u+q*(ww*.66),yy,.13,.30,1.76,.10);}
    if((row===1||row===4)&&level%2===0){box(trim,u,yy-.9,.43,ww+.65,.16,.95);box(ac,u,yy-.28,.86,ww+.6,.07,.07,'metal');for(let q of [-1,0,1])box(ac,u+q*(ww+.5)/2,yy-.57,.86,.06,.60,.06,'metal');}
    if(row===3){box(trim,u+ww*.5+.09,yy,.13,.09,3.2,.12);box(0x85bac3,u,yy+.50,.10,ww,.06,.04,'glass');}
   }
  }
  if(row===0||row===1||row===2){
   const bays=row===2?3:2,span=length*.82/bays;
   for(let i=0;i<bays;i++)b.put('arcade',trim,...P((i-(bays-1)/2)*span,floor+1.52,.62),span,3.0,.62,axis?Math.PI/2:0);
  }
  if(row===1||row===4){
   for(let level=1;level<h/3.2-1;level+=2){
    b.put('bay',trim,...P(0,floor+level*3.2+.65,.28),axis?1.55:length*.89,.31,axis?length*.89:1.55);
    box(ac,0,floor+level*3.2+1.03,.82,length*.82,.42,.12);
   }
  }
  if(row===5){
   for(let q of [-1,1]){box(ac,q*length*.24,floor+1.5,.25,length*.34,2.85,.19);for(let n=0;n<4;n++)box(trim,q*length*.24,floor+.5+n*.58,.365,length*.32,.055,.07);}
  }
  // Street-facing shops, doors, signs and awnings.
  box(lib.shopfront(row),0,floor+1.36,.06,length*.72,2.48,.10,'glass');box(trim,0,floor+1.36,.15,.13,2.66,.14);
  for(let q of [-1,1])box(trim,q*length*.38,floor+1.4,.15,.21,2.8,.24);
  if(row!==0&&row!==3){
   const names=row===5?['MARINA','HARBOR CO.','DOCK 04']:row===4?['SUNSET SURF','LAST WAVE','CORAL MOTEL']:row===1?['RIVIERA','HOTEL AZUL','PACIFIC CLUB']:['PALM RECORDS','CAFE SOL','MANGO MARKET','CINEMA 404'];
   box(lib.sign(names[Math.abs(k+axis)%names.length]),0,floor+3.35,.99,length*.76,.82,.08);
   if(row!==5)for(let j=0;j<8;j++){const u=(j-3.5)*length*.095;b.put('awning',j%2?trim:ac,...P(u,floor+2.72,.80),1.35,.49,length*.095,axis?(side<0?Math.PI:0):side<0?Math.PI/2:-Math.PI/2);}
  }else if(row===0){box(ac,0,floor+1.40,.17,1.5,2.6,.12);box(trim,0,floor+.13,.45,2.6,.18,.9);}
 }
 // Rooftop terraces and equipment create depth from the hill roads.
 b.put('round',0xc1cecb,x-w*.22,floor+h+1.3,z-d*.22,1.8,.6,1.4);
 if(row===4||row===1){for(let q of [-1,1]){b.put('cylinder',0xc8b188,x+q*w*.26,floor+h+1.7,z+d*.20,.09,1.6,.09);b.put('cone',q<0?ac:trim,x+q*w*.26,floor+h+2.4,z+d*.20,3.5,.75,3.5);}}
}
export function buildCity(lib){
 const root=new T.Group();root.name='Palm Bay';const b=new Batches(lib);
 // The road mesh exactly follows the original continuous elevation function.
 surface(root,lib,0,0,358,358,(x,z)=>groundHeight(x,z)-.045,0x48585c,3,'road');
 for(let i=-3;i<=3;i++){
  const a=i*GRID;
  for(let t=-170;t<=170;t+=8){if(Math.abs(t-Math.round(t/GRID)*GRID)<12)continue;for(let q of [-.21,.21]){b.put('box',0xf3d27a,a+q,groundHeight(a,t)+.015,t,.11,.015,3.1);b.put('box',0xf3d27a,t,groundHeight(t,a)+.015,a+q,3.1,.015,.11);}}
  for(let t=-170;t<=170;t+=4)for(let q of [-8.2,8.2]){b.put('box',0xe8dfc7,a+q,groundHeight(a,t)+.01,t,.10,.018,4);b.put('box',0xe8dfc7,t,groundHeight(t,a)+.01,a+q,4,.018,.10);}
 }
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)for(let side of [-1,1]){let x=i*GRID+k*1.9,z=j*GRID+side*10.1;b.put('box',0xeee8d7,x,groundHeight(x,z)+.025,z,1.05,.02,2.4);}
 for(const block of BLOCKS){
  const {x,z,i,j,shortcut,type}=block,art=DISTRICT_ART[j],k=i+j*7;
  surface(root,lib,x,z,40,40,(a,c)=>groundHeight(a,c)+.14,0xd7c9b0,4);
  for(let side of [-1,1]){
   // Rounded curb strips sit inside the non-driveable block bounds.
   for(let d=-18;d<=18;d+=3){b.put('box',0xede2c9,x+side*19.7,groundHeight(x+side*19.7,z+d)+.12,z+d,.28,.26,2.97);b.put('box',0xede2c9,x+d,groundHeight(x+d,z+side*19.7)+.12,z+side*19.7,2.97,.26,.28);}
  }
  if(type==='park'||type==='plaza'){
   for(let side of [-1,1]){
    const xx=x+side*(shortcut?12:9);surface(root,lib,xx,z,shortcut?13:17,32,(a,c)=>groundHeight(a,c)+.18,type==='park'?0x7aa46b:0xe8d7b3,4);
    const yy=groundHeight(xx,z);b.put('cylinder',0xe2d6be,xx,yy+.33,z,4.7,.50,4.7);b.put('cylinder',0x62bfc3,xx,yy+.61,z,4.1,.08,4.1,0,0,0,'water');b.put('cylinder',0xe4ddca,xx,yy+1.02,z,.55,.9,.55);b.put('sphere',0x9bd5d2,xx,yy+1.7,z,.6,.7,.6,0,0,0,'water');
    for(let q of [-12,12]){palm(b,xx,z+q,k+q);b.put('round',0xc99c6b,xx,groundHeight(xx,z+q)+.35,z+q+2,3,.4,.7,0,0,0,'wood');}
   }
  }else for(let side of [-1,1])for(let q of [-1,1]){
   const xx=x+side*(shortcut?12:9),zz=z+q*9,ww=shortcut?10.3:15.5;
   let h=j===0?6+(i%2)*2:j===1?12+(k%3)*3.2:j===2?9+(k%3)*3.2:j===3?23+(k%4)*5:j===4?6+(k%3)*3:6+(k%2)*2.5;
   const variation=(k+ (side>0?1:0)+(q>0?2:0))%4;
   building(b,lib,xx,zz,ww*(.82+variation*.045),12.4+variation*.58,h*(.78+variation*.11),art,k+side+q,j);
  }
  if(shortcut){surface(root,lib,x,z,10,40,(a,c)=>groundHeight(a,c)+.19,0x7b8581,2,'road');for(let t=-16;t<=16;t+=5)b.put('box',0xffd473,x,groundHeight(x,z+t)+.22,z+t,.16,.02,2);}
  for(let side of [-1,1])for(let q of [-1,1]){
   palm(b,x+side*17,z+q*17,k+side+q);
   // Low planters frame entrances while leaving original road/pickup areas clear.
   let xx=x+side*17,zz=z+q*15,yy=groundHeight(xx,zz);b.put('round',0xb98362,xx,yy+.35,zz,1.4,.6,1.2);b.put('sphere',0x598766,xx,yy+.83,zz,1.8,.8,1.5,0,0,0,'leaf');
  }
  for(let side of [-1,1]){let xx=x+side*19,zz=z,yy=groundHeight(xx,zz);b.put('cylinder',0x315563,xx,yy+2.4,zz,.13,4.7,.13,0,0,0,'metal');b.put('round',0x315563,xx,yy+4.8,zz,.28,.16,1.4,0,0,0,'metal');b.put('round',0xffe6ad,xx,yy+4.72,zz+.40,.23,.06,.53,0,0,0,'light');}
  let xx=x+(shortcut?13:-12),zz=z+16.5,yy=groundHeight(xx,zz);b.put('round',0xac7952,xx,yy+.48,zz,2.4,.16,.72,0,0,0,'wood');b.put('round',0xac7952,xx,yy+.83,zz+.3,2.4,.50,.12,0,0,0,'wood');for(let side of [-1,1])b.put('box',0x3c5960,xx+side*.85,yy+.25,zz,.1,.4,.65,0,0,0,'metal');
  b.put('cylinder',0x40746f,x+17,groundHeight(x+17,z)+.46,z, .60,.9,.60,0,0,0,'metal');
 }
 const landmarks=[[1,0],[2,1],[3,2],[2,3],[2,4],[3,5]];
 for(const [i,j] of landmarks){const block=BLOCKS[j*6+i],xx=block.x+(block.shortcut?12:9),zz=block.z+6;landmark(b,lib,j,xx,groundHeight(xx,zz)+.22,zz);}
 // Four original ramps, identical footprint/height and direction to the simulation.
 for(const r of RAMPS){surface(root,lib,r.x,r.z,r.width,r.length,(x,z)=>groundHeight(x,z)+rampHeight(r,x,z)+.04,0xcb8853,.5);for(let i=0;i<6;i++)surface(root,lib,r.x,r.z-4+i*1.6,r.width-.3,.20,(x,z)=>groundHeight(x,z)+rampHeight(r,x,z)+.06,0xffd896,.20);}
 // The beach occupies the seaward side of the eastern coastal road.
 surface(root,lib,197,86,36,132,(x,z)=>.16-(x-179)*.047+.12*Math.sin(z*.09),0xf3d498,3);
 for(let i=0;i<12;i++){
  const xx=185+(i%3)*3,zz=29+i*10,yy=.16-(xx-179)*.047+.12*Math.sin(zz*.09);
  b.put('cylinder',0xa0764a,xx,yy+.98,zz,.07,1.96,.07);b.put('cone',i%2?0xd4674a:0x388583,xx,yy+1.92,zz,2.8,.66,2.8);
  b.put('round',0xf3e7c2,xx+1,yy+.15,zz+.45,.82,.22,1.95);
 }
 // Hand-composed marina: a grounded apron, supported piers and original sailing silhouettes.
 b.put('box',0xb7b49e,0,-.55,184,352,1.1,12);
 for(const x of [-130,-65,65,130]){
  b.put('box',0xae9772,x,-.15,195,15,.8,31,0,0,0,'wood');
  for(let q of [-6,6])for(let z of [185,197,208])b.put('cylinder',0x887459,x+q,-.3,z,.6,3,.6,0,0,0,'wood');
  b.put('cylinder',0xe5b957,x,7,187,1,14,1,0,0,0,'metal');b.put('box',0xe5b957,x+6,13.8,187,13,.4,.5,0,0,0,'metal');for(let k=0;k<6;k++){b.put('box',0xe5b957,x+1+k*2,14.55,187,.17,2.0,.20,0,0,k%2?.9:-.9, 'metal');}
  b.put('box',0xe5b957,x+6,15.2,187,13,.17,.42);b.put('box',0x315563,x,12,187,2.1,2.1,2.3);
  b.put('cylinder',0x52646c,x+11,10.4,187,.07,6,.07,0,0,0,'metal');
 }
 for(let i=0;i<10;i++){let x=-150+i*31,z=221+(i%3)*8;b.put('round',0xf5e4bd,x,-.50,z,3.4,1.1,9);b.put('round',0x216779,x,.10,z+.4,2.8,.23,7);b.put('round',0xf3eddf,x,.62,z+.7,2.1,1,2.8);b.put('cylinder',0xd6e0d1,x,4.75,z,.08,10,.08,0,0,0,'metal');const sail=new T.Shape();sail.moveTo(0,0);sail.lineTo(0,8);sail.lineTo(3.2,0);const g=new T.ShapeGeometry(sail),m=new T.Mesh(g,lib.material(0xffedcd));m.position.set(x,.35,z);m.material.side=T.DoubleSide;root.add(m);}
 for(let i=0;i<8;i++){const x=-162+i*7,z=185;for(let level=0;level<1+i%2;level++){b.put('box',[0xd47454,0x397d89,0xe8c576][i%3],x,1.2+level*2.5,z,6,2.4,3);for(let q=-2;q<=2;q++)b.put('box',0x536d6c,x+q,1.2+level*2.5,z+1.52,.045,2.2,.05);}}
 b.put('cylinder',0xbdb79f,155,-.65,203,8.5,2.4,8.5);b.put('cylinder',0xf2e5c6,155,8,203,5.6,16,5.6);b.put('cylinder',0xd97659,155,12,203,5.65,2.5,5.65);b.put('cylinder',0x3c6b7b,155,17,203,6.4,2.5,6.4,0,0,0,'glass');b.put('cone',0x41696d,155,19,203,7.8,2,7.8);
 // Broad continuous coastal ridges, rather than a row of cone primitives.
 for(let layer=0;layer<3;layer++){
  const geo=new T.PlaneGeometry(1400,170,100,14);geo.rotateX(-Math.PI/2);const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),t=(z+85)/170,peak=32+Math.sin(x*.012+layer)*11+Math.sin(x*.027+layer*2)*7;pos.setY(i,-3+Math.pow(Math.sin(Math.PI*t),.8)*peak*(1+layer*.28));}
  geo.computeVertexNormals();const ridge=new T.Mesh(geo,lib.material([0x83a59b,0x92b0a7,0xa0bbb1][layer]));ridge.position.set(0,0,-280-layer*125);root.add(ridge);
 }
 // City edge retaining walls and rails make the original playable limit legible.
 for(let x=-174;x<=174;x+=6){let y=groundHeight(x,-178);b.put('box',0xaaa78c,x,y/2-.5,-179,6,y+1,1);b.put('box',0xc6cebc,x,y+.55,-179,5.95,.11,.14,0,0,0,'metal');b.put('cylinder',0x72918a,x,y+.22,-179,.11,.8,.11,0,0,0,'metal');}
 b.finish(root);root.userData.batchCount=b.groups.size;return root;
}
