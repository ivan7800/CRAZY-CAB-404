import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const TAXI_STYLES={
 mara:{paint:0xffbc22,length:4.65,width:1.98,roof:1.83,wheel:1.47,name:'Golden Classic'},
 nico:{paint:0x168fd3,length:4.42,width:2.04,roof:1.49,wheel:1.42,name:'Blue Rocket'},
 lola:{paint:0xf47f72,length:4.80,width:2.02,roof:1.57,wheel:1.52,name:'Coral Cruiser'},
 kai:{paint:0x7ae2bb,length:3.85,width:1.90,roof:1.89,wheel:1.21,name:'Mint Phantom'}
};
function material(color,roughness=.45,metalness=0){return new T.MeshStandardMaterial({color,roughness,metalness});}
function add(parent,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function rounded(parent,m,x,y,z,w,h,d,r=.04){return add(parent,new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/3,h/3,d/3)),m,x,y,z);}
function panel(parent,m,points){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>points[i]),3));g.computeVertexNormals();return add(parent,g,m);}
// Continuous longitudinal surface, with rounded shoulders and tapered bow/stern.
function coachwork(width,length,low,top){
 const sections=[[-.5,.72,.10],[-.47,.91,.02],[-.39,1,0],[-.24,1,0],[.12,1,0],[.34,1,0],[.46,.92,-.03],[.5,.76,-.10]],p=[],ix=[];
 const cross=[[-.83,0],[-1,.16],[-1,.67],[-.91,.95],[-.64,1],[.64,1],[.91,.95],[1,.67],[1,.16],[.83,0]];
 sections.forEach(([z,w,h])=>cross.forEach(([x,y])=>p.push(x*width*w/2,low+y*(top-low)+h,z*length)));
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<cross.length;i++){let a=j*cross.length+i,b=j*cross.length+(i+1)%cross.length,c=b+cross.length,d=a+cross.length;ix.push(a,c,b,a,d,c);}
 for(const j of [0,sections.length-1])for(let i=1;i<cross.length-1;i++){let o=j*cross.length;ix.push(o,o+(j?i+1:i),o+(j?i:i+1));}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}
function driver(parent,id){
 const skin=material(id==='mara'?0xb97e58:id==='nico'?0xc58e68:id==='lola'?0xe2a878:0x8c634b),shirt=material(id==='mara'?0x1b5b65:id==='nico'?0xf3dcaa:id==='lola'?0xf0cd69:0x353c59),hair=material(id==='lola'?0x602e25:0x2a292b);
 const g=new T.Group();g.name='driver';g.position.set(-.42,id==='nico'?.66:.84,.05);parent.add(g);
 add(g,new T.CapsuleGeometry(.17,.24,3,7),shirt,0,.24,0);
 add(g,new T.SphereGeometry(.16,10,7),skin,0,.60,-.025).scale.set(.85,1.15,.9);
 add(g,new T.SphereGeometry(.166,10,6,0,Math.PI*2,0,Math.PI*.57),hair,0,.65,-.01);
 for(const side of [-1,1]){const a=add(g,new T.CapsuleGeometry(.055,.24,2,6),skin,side*.18,.28,-.16);a.rotation.x=-.8;}
 const wheel=add(parent,new T.TorusGeometry(.185,.025,5,16),material(0x282e35),-.42,1.16,-.37);wheel.rotation.x=.45;
}
function bakeStatic(root){
 const buckets=new Map();root.updateMatrixWorld(true);
 for(const o of [...root.children])if(o.isMesh&&!o.userData.animated){const key=o.material.uuid;if(!buckets.has(key))buckets.set(key,{material:o.material,geometries:[]});const g=o.geometry.clone().applyMatrix4(o.matrix);g.deleteAttribute('uv');buckets.get(key).geometries.push(g.index?g.toNonIndexed():g);root.remove(o);o.geometry.dispose();}
 for(const {material,geometries} of buckets.values()){const mesh=add(root,mergeGeometries(geometries),material);mesh.name='coachwork';geometries.forEach(g=>g.dispose());}
}
export function buildCab(id='mara',taxi=true,overrideColor){
 const c=TAXI_STYLES[id]||TAXI_STYLES.mara,root=new T.Group();root.name=id;root.userData.style=id;
 const sport=id==='nico',open=id==='lola',compact=id==='kai',w=c.width,l=c.length,roof=c.roof;
 const paint=new T.MeshPhysicalMaterial({color:overrideColor??c.paint,roughness:.27,metalness:.38,clearcoat:1,clearcoatRoughness:.22}),chrome=material(0xc0d4d7,.22,.85),dark=material(0x192f3b,.38,.35),rubber=material(0x202730,.94),cream=material(open?0xf3d7ae:0x47535c,.85),glass=material(0x396879,.12,.48),white=material(0xffecc5,.28),red=material(0xe85242,.3);
 glass.side=T.DoubleSide;glass.transparent=true;glass.opacity=.48;glass.depthWrite=false;glass.metalness=.18;white.emissive=new T.Color(0xffdca2);white.emissiveIntensity=.20;
 add(root,coachwork(w,l,.38,sport?.89:1.03),paint);
 rounded(root,dark,0,.45,0,w*.9,.12,l*.9);
 // Separate hood and trunk panels, bumper inserts, grille and original number plate.
 rounded(root,paint,0,sport?.92:1.065,-l*.315,w*.80,.045,l*.22,.025);
 rounded(root,chrome,0,.48,-l*.492,w*.89,.135,.12);
 rounded(root,chrome,0,.48,l*.494,w*.89,.13,.12);
 rounded(root,dark,0,.67,-l*.498,w*.37,.22,.035,.01);
 for(let i=-3;i<=3;i++)rounded(root,chrome,i*.085,.67,-l*.505,.025,.17,.025,.006);
 rounded(root,cream,0,.56,l*.512,.57,.17,.025,.01);
 for(let i=-2;i<=2;i++)rounded(root,dark,i*.07,.56,l*.517,.022,.07,.009,.003);
 const fz=sport?-.77:-.88,bz=compact?1.06:.93,rz0=sport?-.27:-.47,rz1=compact?.79:.52,base=1.02,rw=w*.36;
 // Raked glass surfaces and structural pillars; convertible has an open cabin.
 panel(root,glass,[[-w*.43,base,fz],[w*.43,base,fz],[rw,roof,rz0],[-rw,roof,rz0]]);
 if(!open){panel(root,glass,[[w*.43,base,bz],[-w*.43,base,bz],[-rw,roof,rz1],[rw,roof,rz1]]);rounded(root,paint,0,roof+.015,(rz0+rz1)/2,rw*2+.06,.09,rz1-rz0+.10,.04);}
 for(const side of [-1,1]){
  if(!open){panel(root,glass,[[side*w*.43,base,bz],[side*w*.43,base,fz],[side*rw,roof,rz0],[side*rw,roof,rz1]]);rounded(root,paint,side*(rw+.02),(base+roof)/2,.26,.075,roof-base+.05,.10,.02);}
  const pillar=rounded(root,chrome,side*(rw+w*.43)/2,(base+roof)/2,(fz+rz0)/2,.065,Math.hypot(roof-base,rz0-fz),.065,.02);pillar.rotation.x=Math.atan2(rz0-fz,roof-base);
  rounded(root,chrome,side*w*.495,.95,.18,.025,.025,l*.46,.01);
  rounded(root,chrome,side*w*.508,.91,.58,.035,.065,.27,.012);
  rounded(root,paint,side*(w*.5+.09),1.11,-.70,.22,.15,.28,.05);
  rounded(root,glass,side*(w*.5+.10),1.12,-.57,.16,.09,.015,.01);
  if(!open){const rearPillar=rounded(root,paint,side*(rw+w*.43)/2,(base+roof)/2,(bz+rz1)/2,.095,Math.hypot(roof-base,bz-rz1),.09,.025);rearPillar.rotation.x=-Math.atan2(bz-rz1,roof-base);}
  // Door shut lines and chromed rocker strips.
  for(const z of [-.65,.96])rounded(root,dark,side*w*.502,.73,z,.012,.39,.015,.003);
  rounded(root,chrome,side*w*.49,.48,0,.032,.04,l*.66,.008);
  for(const z of [-c.wheel,c.wheel]){
   const arch=add(root,new T.TorusGeometry(.455,.045,5,20,Math.PI),paint,side*w*.499,.45,z);arch.rotation.y=Math.PI/2;arch.rotation.z=0;
   const pivot=new T.Group();pivot.position.set(side*w*.495,.44,z);pivot.name=(z<0?'front':'rear')+'_'+(side<0?'left':'right');root.add(pivot);
   const axle=new T.Group();axle.name='wheel';pivot.add(axle);
   const tire=add(axle,new T.CylinderGeometry(.405,.405,.24,20),rubber);tire.rotation.z=Math.PI/2;
   const rim=add(axle,new T.CylinderGeometry(.267,.267,.255,16),chrome);rim.rotation.z=Math.PI/2;
   const hub=add(axle,new T.CylinderGeometry(.105,.105,.27,12),dark);hub.rotation.z=Math.PI/2;
   for(let j=0;j<5;j++){let a=j*Math.PI*2/5;const spoke=rounded(axle,chrome,side*.14,Math.cos(a)*.16,Math.sin(a)*.16,.025,.23,.055,.01);spoke.rotation.x=a;}
   bakeStatic(axle);
  }
  if(sport||compact){rounded(root,white,side*w*.32,.76,-l*.486,.48,.12,.10,.035);rounded(root,red,side*w*.33,.78,l*.486,.43,.105,.10,.025);}
  else{const lamp=add(root,new T.CylinderGeometry(open?.14:.18,open?.14:.18,.07,16),white,side*w*.33,.75,-l*.485);lamp.rotation.x=Math.PI/2;rounded(root,red,side*w*.36,.76,l*.485,.17,.28,.08,.04);}
  for(let z of [-.12,.66]){rounded(root,cream,side*.43,.89,z,.56,.18,.55,.08);const seat=rounded(root,cream,side*.43,1.13,z+.16,.56,.51,.18,.07);seat.rotation.x=-.12;}
 }
 rounded(root,dark,0,1.0,-.55,w*.73,.13,.24,.05);driver(root,id);
 if(sport){rounded(root,dark,0,1.01,l*.40,w*.83,.09,.30,.03);for(let side of [-1,1])rounded(root,dark,side*.62,.94,l*.39,.06,.22,.09,.015);}
 if(open){rounded(root,cream,0,1.05,1.0,w*.81,.10,.25,.04);rounded(root,chrome,0,roof,-.45,rw*2,.06,.055,.02);}
 if(taxi){
  const signZ=open?-.52:.16,signY=open?roof+.09:roof+.17;
  rounded(root,dark,0,signY-.07,signZ,.81,.07,.35,.025);rounded(root,white,0,signY+.05,signZ,.72,.20,.29,.035);for(let i=-1;i<=1;i++)rounded(root,dark,i*.16,signY+.05,signZ-.15,.075,.09,.009,.002);
  // Distinctive checker stripe and roof lamp without copyrighted branding.
  for(const side of [-1,1])for(let j=0;j<9;j++)rounded(root,j%2?dark:cream,side*w*.503,.81,-.68+j*.17,.018,.12,.16,.004);
 }
 bakeStatic(root);return root;
}

// Reusable traffic templates use the same visual language with a much smaller budget.
export function buildTraffic(kind,color,library,variant=0){
 const root=new T.Group(),van=kind==='van',bus=van&&variant%2===0,sport=kind==='compact',length=van?4.6:sport?3.7:4.3,width=1.85,paint=library.material(color,'metal'),glass=library.material(0x3c6c7d,'glass'),dark=library.material(0x25363d,'metal'),trim=library.material(0xc9d9cf,'metal'),lamp=library.material(0xffdf9f,'light');
 add(root,coachwork(width,length,.35,.92),paint);
 const g=new T.BoxGeometry(1,1,1);const box=(mat,x,y,z,w,h,d)=>{let o=add(root,g,mat,x,y,z);o.scale.set(w,h,d);return o;};
 box(glass,0,van?1.38:1.19,.15,1.52,van?.96:.63,van?2.75:1.65);
 box(paint,0,van?1.89:1.54,.18,1.56,.10,van?2.83:1.71);if(bus){box(paint,0,1.06,.15,1.76,.18,2.9);for(const side of [-1,1]){for(let j=0;j<4;j++)box(paint,side*.78,1.49,-.91+j*.65,.06,.65,.065);box(trim,side*.92,.66,.3,.04,.055,2.8);}box(trim,0,1.93,.2,1.3,.035,2.2);}
 for(const side of [-1,1]){
  box(paint,side*.77,van?1.39:1.2,.23,.09,van?1:.64,.11);box(lamp,side*.61,.68,-length*.49,.35,.17,.07);box(library.material(0xd96857),side*.67,.70,length*.49,.22,.21,.08);
  for(const z of [-length*.31,length*.31]){const wheel=new T.Group();wheel.name='wheel';wheel.position.set(side*.94,.39,z);root.add(wheel);const tire=add(wheel,new T.CylinderGeometry(.37,.37,.22,10),dark);tire.rotation.z=Math.PI/2;const rim=add(wheel,new T.CylinderGeometry(.22,.22,.23,8),trim);rim.rotation.z=Math.PI/2;}
 }
 box(trim,0,.45,-length*.50,1.65,.12,.08);box(trim,0,.45,length*.50,1.65,.12,.08);bakeStatic(root);return root;
}
