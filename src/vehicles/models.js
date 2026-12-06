import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {shell,mesh,tube,batch,bakeColours} from './surfaces.js';
import {buildPerson} from '../characters/people.js';

export const TAXI_STYLES={
 mara:{paint:0xffae19,length:4.65,width:1.98,roof:1.83,wheel:1.47,name:'Golden Classic'},
 nico:{paint:0x087ccc,length:4.42,width:2.04,roof:1.49,wheel:1.42,name:'Blue Rocket'},
 lola:{paint:0xeb655e,length:4.80,width:2.02,roof:1.57,wheel:1.52,name:'Coral Cruiser'},
 kai:{paint:0x45cda4,length:3.85,width:1.90,roof:1.89,wheel:1.21,name:'Mint Phantom'}
};
// Each station defines longitudinal position, half-beam, shoulder and deck height.
// The undersides follow the tire envelopes. The interior well opens below the belt line.
const PROFILES={
 mara:[[-.5,.67,.67,.78],[-.44,.9,.83,.94],[-.33,1,.95,1.08],[-.18,.97,1.02,1.09],[.04,.97,.99,.97],[.25,1,1.04,1.06],[.37,.99,1.03,1.06],[.48,.9,.82,.89],[.5,.73,.77,.80]],
 nico:[[-.5,.69,.49,.58],[-.45,.95,.63,.70],[-.32,1,.85,.85],[-.18,.94,.87,.96],[.06,.92,.78,.85],[.28,1,.95,.98],[.42,.97,.88,.94],[.5,.81,.76,.82]],
 lola:[[-.5,.74,.64,.76],[-.42,.96,.85,.88],[-.31,1,.98,1.02],[-.16,.94,.95,1.02],[.08,.94,.89,.92],[.29,1,1.05,1.05],[.43,.97,1.13,1.0],[.5,.87,1.10,.88]],
 kai:[[-.5,.62,.62,.72],[-.46,.86,.80,.85],[-.32,1,.90,.96],[-.20,.95,1.00,1.07],[.08,.94,.98,1.0],[.31,1,1.06,1.06],[.46,.95,1.02,1.04],[.5,.79,.89,.97]]
};
const CABINS={mara:[-.24,-.11,.12,.27],nico:[-.27,-.095,.055,.32],lola:[-.23,-.14,-.12,-.11],kai:[-.32,-.21,.23,.36]};
const pbr=(color,roughness=.45,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
function pad(parent,m,x,y,z,w,h,d,r=.035){return mesh(parent,new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/3,h/3,d/3)),m,x,y,z);}
function profileAt(profile,z){
 let i=1;while(i<profile.length-1&&profile[i][0]<z)i++;
 const a=profile[i-1],b=profile[i],t=T.MathUtils.clamp((z-a[0])/(b[0]-a[0]),0,1);
 return a.map((v,k)=>T.MathUtils.lerp(v,b[k],t));
}
function bodyGeometry(c,profile){
 const stations=new Set(profile.map(p=>p[0]));
 for(const wheel of [-c.wheel,c.wheel])for(let i=0;i<=14;i++)stations.add((wheel+.475*Math.cos(i*Math.PI/14))/c.length);
 const rows=[...stations].sort((a,b)=>a-b).map(t=>{
  const [,beam,h,deck]=profileAt(profile,t),z=t*c.length,w=beam*c.width/2;
  const delta=Math.min(Math.abs(z-c.wheel),Math.abs(z+c.wheel));
  const sill=delta<.475?.42+Math.sqrt(.475**2-delta**2):.355;
  const lip=Math.max(h,sill+.065),mid=t>-.19&&t<.22?.60:deck;
  return [[-.81,sill],[-.98,sill],[-1,(lip+sill)/2],[-.98,lip],[-.87,lip+.04],[-.64,deck],[0,mid],[.64,deck],[.87,lip+.04],[.98,lip],[1,(lip+sill)/2],[.98,sill],[.81,sill],[.68,.37],[-.68,.37]].map(([x,y])=>[x*w,y,z]);
 });
 return shell(rows);
}
function canopy(w,length,base,roof,stations){
 const [nose,a,b,tail]=stations;
 return shell([[nose,.87,base+.045],[a,.71,roof-.045],[(a+b)/2,.72,roof],[b,.70,roof-.03],[tail,.85,base+.04]].map(([t,width,top])=>{
  const half=w/2;return [[-.85,base-.035],[-.85,base],[ -width,top-.025],[-width*.84,top],[0,top+.018],[width*.84,top],[width,top-.025],[.85,base],[.85,base-.035]].map(([x,y])=>[x*half,y,t*length]);
 }));
}
function oval(parent,mat,x,y,z,rx,ry,rz){const o=mesh(parent,new T.SphereGeometry(1,16,10),mat,x,y,z);o.scale.set(rx,ry,rz);return o;}
const GLYPHS={T:['111','010','010','010','010'],A:['010','101','111','101','101'],X:['101','101','010','101','101'],I:['111','010','010','010','111'],P:['110','101','110','100','100'],B:['110','101','110','101','110'],'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['110','001','010','100','111'],'3':['110','001','010','001','110'],'4':['101','101','111','001','001']};
function letters(parent,word,m,y,z,size,back=false){
 [...word].forEach((ch,j)=>GLYPHS[ch].forEach((line,i)=>{
  for(let col=0;col<3;col++)if(line[col]==='1')mesh(parent,new T.BoxGeometry(size*1.04,size*1.04,.005),m,(back?1:-1)*((j-word.length/2)*4+col+1)*size,y+(2-i)*size,z);
 }));
}
function wheel(parent,side,sport,id,rubber,trim,dark,accent){
 const wheel=new T.Group();wheel.name='wheel';parent.add(wheel);
 const section=[[.242,-.123],[.323,-.137],[.379,-.117],[.405,-.075],[.411,0],[.405,.075],[.379,.117],[.323,.137],[.242,.123],[.242,-.123]];
 const tire=mesh(wheel,new T.LatheGeometry(section.map(([r,y])=>new T.Vector2(r,y)),32),rubber);tire.rotation.z=-Math.PI/2;
 for(const [radius,depth,r,material] of [[.33,.127,.014,id==='lola'?accent:rubber],[.258,.134,.021,trim],[.214,.128,.012,dark]]){
  const ring=mesh(wheel,new T.TorusGeometry(radius,r,5,32),material,side*depth);ring.rotation.y=Math.PI/2;
 }
 // The tread is a continuous chevron strip around both shoulders.
 const treadP=[],treadUV=[],treadI=[];
 for(let i=0;i<32;i++)for(const shoulder of [-1,1]){
  const offset=treadP.length/3,angle=i*Math.PI/16;
  for(const [width,twist,r] of [[.032,0,.411],[.103,.055,.397],[.105,.075,.397],[.032,.021,.411]]){
   treadP.push(shoulder*width,r*Math.cos(angle+twist),r*Math.sin(angle+twist));treadUV.push(width,i/32);
  }
  treadI.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
 }
 const tread=new T.BufferGeometry();tread.setAttribute('position',new T.Float32BufferAttribute(treadP,3));tread.setAttribute('uv',new T.Float32BufferAttribute(treadUV,2));tread.setIndex(treadI);tread.computeVertexNormals();
 const grooves=pbr(0x303239,.93);grooves.side=T.DoubleSide;mesh(wheel,tread,grooves);
 const axle=mesh(wheel,new T.CylinderGeometry(.238,.238,.16,24),dark);axle.rotation.z=Math.PI/2;
 const count={mara:12,nico:6,lola:16,kai:5}[id];
 for(let i=0;i<count;i++){
  const a=i*Math.PI*2/count,b=a+(sport?.28:.12);
  tube(wheel,trim,[[side*.14,.065*Math.cos(a),.065*Math.sin(a)],[side*.155,.15*Math.cos(b),.15*Math.sin(b)],[side*.14,.25*Math.cos(b),.25*Math.sin(b)]],id==='kai'?.034:.017);
 }
 oval(wheel,accent,side*.15,0,0,.03,id==='mara'?.14:.08,id==='mara'?.14:.08);
 batch(wheel);
}
export function buildCab(id='mara',taxi=true,overrideColor){
 const c=TAXI_STYLES[id]||TAXI_STYLES.mara;
 if(!PROFILES[id])id='mara';
 const root=new T.Group();root.name=id;root.userData.style=id;
 const {width:w,length:l,roof}=c,open=id==='lola',sport=id==='nico',classic=id==='mara',base=sport?.875:1.005;
 const paint=new T.MeshPhysicalMaterial({color:overrideColor??c.paint,roughness:.25,metalness:.4,clearcoat:1,clearcoatRoughness:.16});
 const trim=pbr(0xcad4c9,.23,.78),dark=pbr(0x122937,.35,.28),rubber=pbr(0x212529,.88),ivory=pbr(0xffe6b2,.47,.12),leather=pbr(open?0xb9653e:0x354855,.76),glass=pbr(0x397584,.14,.15);
 glass.transparent=true;glass.opacity=.48;glass.depthWrite=false;glass.side=T.DoubleSide;
 const head=pbr(0xffefca,.19,.15),brake=pbr(0xae2631,.24,.2);head.emissive.set(0xffdaa4);head.emissiveIntensity=.45;brake.emissive.set(0xff2411);brake.emissiveIntensity=.18;brake.name='stop_lens';
 const model=mesh(root,bodyGeometry(c,PROFILES[id]),paint);model.name='formed_body';
 const stations=CABINS[id],front=stations[0]*l,a=stations[1]*l,b=stations[2]*l,rear=stations[3]*l;
 mesh(root,canopy(w,l,base,roof,stations),glass);
 if(!open){
  const roofPaint=(classic||id==='kai')?ivory:paint;
  mesh(root,shell([[a-.055,.59,-.045],[a,.69,0],[(a+b)/2,.72,.035],[b,.69,0],[b+.05,.59,-.035]].map(([z,s,h])=>[[-1,-.04],[-1,0],[-.72,.035],[0,.055],[.72,.035],[1,0],[1,-.04]].map(([x,y])=>[x*w*s/2,roof+h+y,z]))),roofPaint);
 }
 for(const side of [-1,1]){
  const x=side*w/2;
  tube(root,trim,[[x*.85,base,front],[x*.78,(base+roof)/2,(front+a)/2],[x*.70,roof,a]],.032);
  if(!open){
   tube(root,paint,[[x*.70,roof,b],[x*.78,(base+roof)/2,(b+rear)/2],[x*.85,base,rear]],sport?.064:.055);
   tube(root,dark,[[x*.85,base,b*.45],[x*.705,roof,b*.45]],.033);
  }
  tube(root,trim,[[x*.85,base,front],[x*.91,base+.022,0],[x*.85,base,open?1.05:rear]],.024);
  const hinge=new T.Group();hinge.name='door_'+(side>0?'right':'left');hinge.position.set(x*.96,0,-.72);root.add(hinge);
  // Raised coachbuilt insert and door outline follow the tumblehome of the shell.
  const sideX=t=>side*(w/2)*profileAt(PROFILES[id],t/l)[1];
  const insert=[[-.70,.84],[.78,open?.99:.91],[.75,.65],[-.49,.57],[-.68,.63]];
  const shape=new T.Shape(insert.map(([z,y])=>new T.Vector2(z,y)));
  const door=new T.ShapeGeometry(shape);const pos=door.attributes.position;
  for(let i=0;i<pos.count;i++){const z=pos.getX(i),y=pos.getY(i);pos.setXYZ(i,sideX(z)*1.008-hinge.position.x,y,z+.72);}
  door.computeVertexNormals();const accent=classic?dark:open?ivory:sport?dark:leather;accent.side=T.DoubleSide;mesh(hinge,door,accent);
  tube(hinge,trim,insert.slice(0,2).map(([z,y])=>[sideX(z)*1.015-hinge.position.x,y,z+.72]),.013);
  pad(hinge,trim,sideX(.52)*1.02-hinge.position.x,.91,1.24,.035,.038,.19);
  if(classic||id==='kai')for(let j=0;j<7;j+=2)pad(hinge,ivory,sideX(-.52+j*.12)*1.02-hinge.position.x,.77,.20+j*.12,.016,.065,.09,.005);
  batch(hinge);
  tube(root,trim,[[x*.88,base,front+.16],[x*1.12,base+.10,front+.12]],.022);oval(root,paint,x*1.12,base+.13,front+.11,.12,.073,.12);
  for(const z of [-c.wheel,c.wheel]){
   const pivot=new T.Group();pivot.position.set(x*.96,.42,z);pivot.name=(z<0?'front':'rear')+'_'+(side<0?'left':'right');root.add(pivot);
   wheel(pivot,side,sport,id,rubber,trim,dark,open?ivory:paint);
  }
  const lampX=x*(classic?.62:.69);
  if(classic||open){
   for(const offset of (open?[-.08,.08]:[0])){oval(root,trim,lampX+offset,.735,-l*.478,open?.104:.161,open?.104:.161,.10);oval(root,head,lampX+offset,.735,-l*.492,open?.082:.13,open?.082:.13,.06);}
  }else{const o=oval(root,head,lampX,sport?.66:.79,-l*.46,.22,.05,.16);o.rotation.y=side*.45;}
  oval(root,brake,x*.76,open?.94:sport?.77:.79,l*.476,open?.096:.18,open?.13:.058,.085);
  if(open){tube(root,trim,[[x*.93,.92,l*.19],[x*.96,1.12,l*.40],[x*.89,1.13,l*.48]],.031);}
  for(const z of [-.03,.72]){pad(root,leather,x*.42,.79,z,.59,.19,.53,.08);const back=pad(root,leather,x*.42,base+.05,z+.20,.58,.46,.16,.07);back.rotation.x=.13;for(let i=-1;i<=1;i++)pad(root,ivory,x*.42+i*.12,base+.05,z+.10,.018,.32,.022,.005);}
 }
 // Bonnet relief follows the authored deck stations, including the front rake.
 const deckPoint=(t,x,lift=0)=>[x,profileAt(PROFILES[id],t)[3]+lift,t*l];
 for(const side of [-1,1]){
  const path=[-.455,-.39,-.32,-.245].map((t,i)=>deckPoint(t,side*(.28+i*.056),.018));
  tube(root,classic||open?trim:dark,path,classic?.014:.009);
  if(sport){
   const stripe=shell([-.462,-.40,-.32,-.255].map(t=>{
    const [x,y,z]=deckPoint(t,side*.26,.023);return [[x-.046,y-.002,z],[x-.046,y+.001,z],[x+.046,y+.001,z],[x+.046,y-.002,z]];
   }));mesh(root,stripe,ivory);
   for(let j=0;j<3;j++){const v=deckPoint(-.36+j*.026,side*.51,.014);pad(root,dark,...v,.145,.018,.035,.005);}
  }
  if(open){
   const points=[[side*.78,1.02,.92],[side*.88,1.17,l*.40],[side*.84,1.16,l*.48]];
   tube(root,ivory,points,.048);
  }
  if(classic){
   oval(root,trim,side*w*.31,.74,-l*.484,.18,.18,.081);
   oval(root,head,side*w*.31,.74,-l*.504,.127,.123,.039);
   for(const dy of [-.045,.045])tube(root,trim,[[side*w*.31-.094,.74+dy,-l*.511],[side*w*.31,.74+dy,-l*.513],[side*w*.31+.094,.74+dy,-l*.511]],.006);
  }
 }
 if(id==='kai'){
  for(const x of [-.47,.47])tube(root,trim,[[x,roof+.01,-.54],[x,roof+.14,-.46],[x,roof+.14,.71],[x,roof+.01,.78]],.027);
  for(const z of [-.39,.60])pad(root,dark,0,roof+.14,z,1.02,.038,.075);
 }
 if(classic){for(const t of [-.451,-.426,-.401]){const pt=deckPoint(t,0,.026);pad(root,trim,...pt,.035,.035,.13,.01);}}
 pad(root,dark,0,base-.04,front+.25,w*.70,.14,.27,.055);
 const driver=buildPerson(['mara','nico','lola','kai'].indexOf(id),classic?0x288e87:0xe6b067);
 driver.name='driver';driver.scale.setScalar(sport?.49:.56);driver.position.set(-.42,sport?.55:.68,-.08);
 for(const [i,limb] of driver.userData.limbs.entries())limb.rotation.x=i%2?.95:1.35;
 // Runtime joint references are for pedestrians only. The seated driver is a static GLB hierarchy.
 driver.traverse(o=>{o.userData={};});root.add(driver);
 const driverFinish=new T.MeshStandardMaterial({vertexColors:true,roughness:.81});
 bakeColours(driver,driverFinish,null,true);
 for(const child of [...driver.children])if(!child.isMesh)driver.remove(child);
 const steering=mesh(root,new T.TorusGeometry(.164,.019,6,20),dark,-.42,base+.075,-.41);steering.rotation.x=-.42;
 const lip=classic||open?trim:dark;
 for(const end of [-1,1]){
  tube(root,lip,[[-w*.425,.51,end*l*.457],[-w*.35,.49,end*l*.492],[0,.475,end*l*.505],[w*.35,.49,end*l*.492],[w*.425,.51,end*l*.457]],sport?.048:.065);
 }
 pad(root,dark,0,classic?.70:.60,-l*.497,w*.46,.145,.05);
 for(let i=-3;i<=3;i++)pad(root,trim,i*.094,classic?.70:.60,-l*.504,.019,.115,.016,.005);
 pad(root,ivory,0,.655,l*.505,.52,.155,.03,.015);letters(root,'PB0'+(['mara','nico','lola','kai'].indexOf(id)+1),dark,.655,l*.51,.022,true);
 if(sport){for(const x of [-.58,.58])pad(root,dark,x,.99,l*.4,.043,.19,.09);pad(root,paint,0,1.093,l*.4,w*.85,.046,.26);}
 if(taxi){
  const y=roof+(open?.12:.17),z=open?a:.05;
  for(const x of [-.23,.23])pad(root,dark,x,y-.09,z,.07,.17,.13);
  pad(root,ivory,0,y+.045,z,.68,.205,.28,.05);
  for(const end of [-1,1])letters(root,'TAXI',dark,y+.045,z+end*.142,.029,end>0);
 }
 batch(root);return root;
}

// Simulation classes retain their original bounds. Fleet variants only choose art.
export function buildTraffic(kind,color,library,variant=0,far=false){
 const options=kind==='van'?['shuttle','delivery','utility']:kind==='compact'?['hatch','coupe','roadster']:['saloon','estate','fastback'];
 const style=options[Math.floor(variant/2)%options.length],long=kind==='van',low=['coupe','roadster','fastback'].includes(style);
 const l=long?4.6:kind==='compact'?3.7:4.3,w=1.85,h=long?1.88:low?1.32:1.55;
 const root=new T.Group();root.userData.body=style;
 const paint=library.material(color,'metal'),glass=library.material(0x315b6d,'glass'),dark=library.material(0x24353d,'metal'),trim=library.material(0xc3ccbc,'metal');
 const profile=PROFILES[low?'nico':long?'kai':'mara'];
 const rows=profile.map(([t,beam,height,deck])=>[[-.85,.35],[-1,.48],[-.98,height*.87],[-.76,deck*.91],[.76,deck*.91],[.98,height*.87],[1,.48],[.85,.35]].map(([x,y])=>[x*w*beam/2,y,t*l]));
 mesh(root,shell(rows),paint);
 const tail=style==='estate'||long||style==='hatch'?.43:.29;
 const stations=long?[-.43,-.32,.34,tail]:[-.27,-.11,style==='roadster'?-.08:tail-.1,tail];
 mesh(root,canopy(w,l,.84,h,stations),glass);
 if(style!=='roadster')pad(root,paint,0,h,(stations[1]+stations[2])*l/2,w*.68,.075,(stations[2]-stations[1])*l+.06);
 if(style==='delivery')pad(root,paint,0,1.37,.64,1.58,.99,1.67,.1);
 if(!far){
  for(const s of [-1,1]){
   for(const z of [-l*.31,l*.31]){
    const axle=new T.Group();axle.name='wheel';axle.position.set(s*.89,.37,z);root.add(axle);
    const tire=mesh(axle,new T.CylinderGeometry(.37,.37,.22,14),dark);tire.rotation.z=Math.PI/2;
    const rim=mesh(axle,new T.CylinderGeometry(.205,.205,.23,12),trim);rim.rotation.z=Math.PI/2;batch(axle);
   }
   for(let j=0;j<(long?3:1);j++)tube(root,paint,[[s*.79,.85,(j-1)*.71+.20],[s*.65,h,(j-1)*.66+.20]],.028);
   oval(root,library.material(0xffdfac,'light'),s*.62,.66,-l*.482,.17,.065,.09);
   oval(root,library.material(0xbb4939,'light'),s*.65,.70,l*.483,.13,.075,.08);
  }
 }else{
  for(const s of [-1,1])for(const z of [-l*.31,l*.31]){const tire=mesh(root,new T.CylinderGeometry(.37,.37,.24,8),dark,s*.89,.37,z);tire.rotation.z=Math.PI/2;}
 }
 if(far){
  const distant=new T.MeshStandardMaterial({vertexColors:true,roughness:.52});
  bakeColours(root,distant,glass);root.children.at(-1).name='distant_body';
 }
 batch(root);return root;
}
