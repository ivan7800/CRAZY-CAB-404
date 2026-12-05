import {RAMPS,rampHeight} from './stunts.js';
import {passengerProfile} from './customers.js';
import {SIGNALS,signalGreen} from './traffic.js';
import {Mesh,face3,quad3,frustum3} from './gl.js';import {GRID,ROAD,LIMIT,STOPS,BLOCKS,SHORTCUT_WIDTH,groundHeight,markerIds,markerColor} from './model.js';
const styles={villa:['e8ba91','c47852'],market:['e9bd73','df6c45'],tower:['a4cbd2','397d95'],hotel:['f1d8b0','57a7aa'],garage:['b9b4a1','9a6145'],port:['c6a887','477a91']};
function platform(m,x,z,w,d,c,lift=.04){m.surface(x,z,w,d,(a,b)=>groundHeight(a,b)+lift,c,3);}
function fixed(m,x,z,w,d,h,c){let y=groundHeight(x,z),lo=Math.min(groundHeight(x,z-d/2),groundHeight(x,z+d/2));m.box(x,lo-.05,z,w,y-lo+h+.05,d,c);return y+h;}
function tree(m,x,z){const y=groundHeight(x,z);frustum3(m,x,y,z,.32,.20,4.9,'9b7954',7);frustum3(m,x,y+4.8,z,.38,.55,.55,'526e39',7);for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,dx=Math.sin(a),dz=Math.cos(a),sx=Math.cos(a),sz=-Math.sin(a),p=[x,y+5.25,z],mid=[x+dx*1.6,y+5.65,z+dz*1.6],tip=[x+dx*3.1,y+4.65,z+dz*3.1],l=[mid[0]+sx*.62,mid[1]-.12,mid[2]+sz*.62],r=[mid[0]-sx*.62,mid[1]-.12,mid[2]-sz*.62];face3(m,p,mid,l,'4d9b59');face3(m,p,r,mid,'2e784e');face3(m,mid,tip,l,'60aa62');face3(m,mid,r,tip,'358552');}}
function landmark(m,x,z,w,d,type,k){let [c,trim]=styles[type],h=type==='tower'?26+(k%4)*5:type==='hotel'?19+(k%3)*3:type==='villa'?7:type==='port'?6:type==='garage'?5:10+(k%3)*3;let y=fixed(m,x,z,w,d,.38,'b5a68e');m.box(x,y,z,w,h,d,c).box(x,y+h,z,w+.5,.4,d+.5,trim); facadeDetails(m,x,y,z,w,d,h,type,k,trim);if(type==='villa'){for(let i=0;i<4;i++)m.box(x,y+h+.4+i*.44,z,w-i*1.6,.46,d-i*1.6,'b66a4d');}else if(type==='tower'||type==='hotel'){m.box(x,y+h+.4,z,w*.62,2,d*.6,trim).box(x,y+h+2.4,z,w*.25,.45,d*.25,'f3e5c4');}else if(type==='port'){m.box(x,y+h+.4,z,w*.85,.6,d*.75,'547986');}for(let yy=2.3;yy<h-1;yy+=3.1){for(let u=-w/2+1.5;u<w/2-1;u+=2.9)for(let sign of [-1,1])m.box(x+u,y+yy,z+sign*(d/2+.03),1.6,1.35,.07,'476b83');for(let u=-d/2+1.5;u<d/2-1;u+=3.1)for(let sign of [-1,1])m.box(x+sign*(w/2+.03),y+yy,z+u,.07,1.35,1.7,'476b83');}m.box(x,y,z+d/2+.06,2.4,2.4,.11,'304d5e');if(type==='market'||type==='hotel'){for(let i=0;i<5;i++)m.box(x+(i-2)*w*.15,y+2.8,z+d/2+.6,w*.15,.22,1.45,i%2?'f5e1b5':trim);m.box(x,y+3.4,z+d/2+.09,w*.62,.85,.18,trim);}if(type==='garage'||type==='port')m.box(x,y,z+d/2+.1,w*.6,3,.12,'51666a');}
function park(m,b){let {x,z,shortcut}=b;for(let side of [-1,1]){let xx=x+side*(shortcut?12:9);platform(m,xx,z,shortcut?14:18,34,b.type==='plaza'?'d9ba8b':'71a46f',.08);for(let dz of [-12,12])tree(m,xx,z+dz);let y=groundHeight(xx,z);m.box(xx,y+.08,z,3,.45,3,'d9d2bd').box(xx,y+.55,z,2.4,.12,2.4,'48a9c2');m.box(xx,y+.1,z+6,3,.65,.6,'a36b45');}if(!shortcut)platform(m,x,z,2,34,'eee2bf',.11);}
export function city(){let m=new Mesh();m.box(0,-1.2,0,550,.4,550,'3a98b4');platform(m,0,0,358,358,'495761',0);for(let i=-3;i<=3;i++){let p=i*GRID;for(let t=-LIMIT+7;t<LIMIT;t+=8){if(roadDistanceLocal(t)<12)continue;platform(m,p,t,.18,3.4,'efc65e',.026);platform(m,t,p,3.4,.18,'efc65e',.026);}for(let a of [-1,1]){platform(m,p+a*(ROAD/2-.6),0,.14,348,'d4d8d1',.03);platform(m,0,p+a*(ROAD/2-.6),348,.14,'d4d8d1',.03);}}
for(let b of BLOCKS){let {x,z,type,shortcut}=b;platform(m,x,z,40,40,'d1c7b1',.065);if(type==='park'||type==='plaza')park(m,b);else {for(let a of [-1,1])for(let q of [-1,1])landmark(m,x+a*(shortcut?12:9),z+q*9,shortcut?10.4:14,14,type,b.i*6+b.j+q+a);for(let a of [-17,17])for(let q of [-17,17])tree(m,x+a,z+q);}if(shortcut){platform(m,x,z,SHORTCUT_WIDTH,GRID-ROAD,'68757a',.10);for(let t=-15;t<=15;t+=6)platform(m,x,z+t,.22,2.1,'ffce57',.13);for(let a of [-1,1]){let xx=x+a*5.2;platform(m,xx,z,.26,40,'f6cf63',.12);for(let zz of [z-17,z+17]){let y=groundHeight(xx,zz);m.box(xx,y,zz,.28,1.15,.28,'f3a43e');}}}for(let a of [-19,19]){let xx=x+a,y=groundHeight(xx,z);m.box(xx,y,z,.18,4,.18,'596368').box(xx,y+4,z,.85,.18,.4,'f5e6b2');}}
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){let X=i*GRID,Z=j*GRID;for(let k=-3;k<=3;k++){platform(m,X+k*2,Z+10,1.1,2.1,'d9d9cf',.035);platform(m,X+k*2,Z-10,1.1,2.1,'d9d9cf',.035);}}
// Sea-facing piers and cranes, outside playable boundaries.
for(let x of [-130,-66,66,130]){m.box(x,-.2,194,16,.6,30,'a88d6c');for(let q of [-6,6])m.box(x+q,-.8,203,.8,1.6,.8,'75614d');m.box(x,0,188,1.2,15,1.2,'c89043').box(x+6,14.4,188,13,.8,.8,'c89043').box(x+12,9.5,188,.12,5,.12,'525b5b');}m.box(151,0,202,5,14,5,'e9e0ca').box(151,14,202,6,2,6,'d16c50').box(151,16,202,4,2,4,'fff0ad');for(const r of RAMPS)rampMesh(m,r);coastalDetails(m);return m;}
function roadDistanceLocal(t){return Math.abs(t-Math.round(t/GRID)*GRID);}
export function vehicle(m,x,z,yaw,c,taxi=false,kind='sedan',pose=null){
 const base=groundHeight(x,z),scale=kind==='compact'?.84:kind==='sport'?1.06:1,co=Math.cos(yaw),si=Math.sin(yaw);
 const P=(u,v,t)=>[x+u*co+t*scale*si,base+v,z-u*si+t*scale*co];
 const box=(dx,y,dz,w,h,d,col)=>m.box(...P(dx,y,dz),w,h,d*scale,col,yaw);
 // Ground-conforming contact shadow, not a full shadow map.
 contactShadow(m,x,z,yaw,2.1,4.25*scale,pose?Math.max(0,pose.y-base):0);
 const first=m.a.length;const panel=(mesh,a,b,c,d,shade)=>quad3(mesh,a,d,c,b,shade);
 const rings=[[-2.15,.88,.48,.86],[-1.80,1.02,.37,1.02],[1.68,1.02,.37,1.02],[2.12,.87,.48,.88]];
 for(let i=0;i<rings.length-1;i++){let [z0,a,lo,hi]=rings[i],[z1,b,lo1,hi1]=rings[i+1];panel(m,P(-a,lo,z0),P(-a,hi,z0),P(-b,hi1,z1),P(-b,lo1,z1),c);panel(m,P(a,lo,z0),P(b,lo1,z1),P(b,hi1,z1),P(a,hi,z0),c);panel(m,P(-a,hi,z0),P(a,hi,z0),P(b,hi1,z1),P(-b,hi1,z1),c);panel(m,P(-a,lo,z0),P(-b,lo1,z1),P(b,lo1,z1),P(a,lo,z0),'30383d');}
 for(let i of [0,3]){let [zz,a,lo,hi]=rings[i];panel(m,P(-a,lo,zz),P(a,lo,zz),P(a,hi,zz),P(-a,hi,zz),c);}
 const van=kind==='van',roof=van?2.16:kind==='sport'?1.54:1.75,front=van?-.9:-.85,back=van?1.8:1.20;
 const A=P(-.88,1.02,front),B=P(.88,1.02,front),C=P(.72,roof,van?-.58:-.28),D=P(-.72,roof,van?-.58:-.28),E=P(-.88,1.02,back),F=P(.88,1.02,back),G=P(.72,roof,van?1.65:.82),H=P(-.72,roof,van?1.65:.82);
 panel(m,A,B,C,D,'557f98');panel(m,F,E,H,G,'426b81');panel(m,E,A,D,H,'385b70');panel(m,B,F,G,C,'385b70');panel(m,D,C,G,H,c);
 box(0,1.03,-1.47,1.76,.045,.68,c);box(0,.39,-2.16,1.75,.15,.16,'b9c9cc');box(0,.39,2.16,1.75,.15,.16,'b9c9cc');
 box(0,.62,-2.16,.65,.16,.05,'38444d');
 for(const side of [-1,1]){
  box(side*.64,.65,-2.17,.42,.22,.07,'fff0bf');box(side*.64,.65,2.17,.42,.20,.07,'e7453b');box(side*1.04,.93,-.7,.22,.15,.32,c);
  box(side*.885,1.07,.3,.045,roof-1.08,.12,c);
  box(side*1.025,.86,.55,.05,.07,.29,'e2d9bf');
  for(const zc of [-1.35,1.35])wheel3(m,P,side,zc,scale,taxi?10:8);
 }
 box(0,.56,2.19,.53,.19,.04,'ede0a5');
 if(taxi){box(0,roof,.18,.94,.16,.48,'d89822');box(0,roof+.16,.18,.79,.24,.39,'fff3ba');for(let i=-3;i<=3;i++)for(let side of [-1,1])box(side*1.03,.79,i*.25,.04,.17,.23,i%2?'222d36':'fff0bf');}
 if(pose)tiltCabMesh(m,first,x,z,yaw,base,pose);
}
function wheel3(m,P,side,z,scale,n){const x=side*1.025,outer=x+side*.17,inner=x-side*.15;for(let i=0;i<n;i++){let a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;const p=(u,r,t)=>P(u,.43+Math.cos(t)*r,z+Math.sin(t)*r/scale);const q=(a,b,c,d,col)=>side>0?quad3(m,a,d,c,b,col):quad3(m,a,b,c,d,col);q(p(inner,.40,a),p(outer,.40,a),p(outer,.40,b),p(inner,.40,b),'242a30');q(p(outer,.40,a),p(outer,.25,a),p(outer,.25,b),p(outer,.40,b),'353d43');if(side>0)face3(m,P(outer,.43,z),p(outer,.25,a),p(outer,.25,b),i%2?'98a7af':'c5d0d1');else face3(m,P(outer,.43,z),p(outer,.25,b),p(outer,.25,a),i%2?'98a7af':'c5d0d1');}}
function contactShadow(m,x,z,yaw,w,d,lift=0){const co=Math.cos(yaw),si=Math.sin(yaw),center=[x,groundHeight(x,z)+.035,z],c=lift>1?'414e55':'35424a';for(let i=0;i<12;i++){const p=j=>{let a=j*Math.PI/6,u=Math.cos(a)*w*.6,v=Math.sin(a)*d*.55,xx=x+u*co+v*si,zz=z-u*si+v*co;return [xx,groundHeight(xx,zz)+.04,zz];};face3(m,center,p(i+1),p(i),c);}}
export function actors(s,range=Infinity){let m=new Mesh();const close=p=>Math.hypot(p.x-s.car.x,p.z-s.car.z)<=range;for(let t of s.traffic)if(close(t))vehicle(m,t.x,t.z,-t.yaw,t.color,false,t.kind);for(let p of s.pedestrians)if(close(p))walkingPerson(m,p);for(let p of SIGNALS)if(close(p))signalMesh(m,p,s.elapsed);vehicle(m,s.car.x,s.car.z,-s.car.yaw,s.driver.color,true,s.driver.kind,s.car);cabEffects(m,s);let ids=markerIds(s);for(let id of ids){let p=STOPS[id];if(!close(p))continue;let base=groundHeight(p.x,p.z),c=markerColor(s,id);for(let i=0;i<16;i++){let a=i*Math.PI/8;m.box(p.x+Math.sin(a)*4.3,groundHeight(p.x+Math.sin(a)*4.3,p.z+Math.cos(a)*4.3)+.045,p.z+Math.cos(a)*4.3,1.45,.08,.23,c,a+Math.PI/2);}let y=base+3.0+Math.sin(s.elapsed*3)*.25;m.box(p.x,y,p.z,.8,.8,.8,c,Math.PI/4+s.elapsed);if(!s.job&&!s.challenge){m.box(p.x,base+.15,p.z,.48,1.1,.43,passengerProfile(s,id).color).box(p.x,base+1.27,p.z,.45,.45,.45,'d8a277');for(let a of [-1,1])m.box(p.x+a*.14,base,p.z,.18,.54,.2,'363e4b');}}return m;}

function walkingPerson(m,p){
  const y=groundHeight(p.x,p.z),s=Math.sin(p.walk)*.20;
  m.box(p.x,y+.55,p.z,.38,.72,.40,p.shirt).box(p.x,y+1.28,p.z,.34,.36,.34,'d8a277').box(p.x,y+1.58,p.z,.36,.13,.35,'49382e');
  for(const side of [-1,1]){
    m.box(p.x+side*s,y+.04,p.z+side*.12,.21,.56,.17,'394756');
    m.box(p.x-side*s,y+.58,p.z+side*.27,.17,.48,.15,'d8a277');
  }
}
function signalMesh(m,p,time){
  for(const axis of ['x','z']){
    const x=p.x+(axis==='z'?7.8:-7.8),z=p.z+(axis==='z'?-7.8:7.8),y=groundHeight(x,z);
    m.box(x,y,z,.22,3.8,.22,'48545b').box(x,y+3.7,z,.65,1.1,.65,'24303a');
    m.box(x,y+4.35,z,.45,.37,.45,signalGreen(p.x,p.z,axis,time)?'593c3c':'ff5148');
    m.box(x,y+3.79,z,.45,.37,.45,signalGreen(p.x,p.z,axis,time)?'42f19a':'294b3b');
  }
}

function rampMesh(m,r){const h=(x,z)=>groundHeight(x,z)+rampHeight(r,x,z)+.035;m.surface(r.x,r.z,r.width,r.length,h,'db9340',.5);for(let i=0;i<5;i++)m.surface(r.x,r.z-4+i*2,r.width-.45,.25,(x,z)=>h(x,z)+.025,'ffe1a0',.35);for(let side of [-1,1]){const x=r.x+side*r.width/2;for(let i=0;i<20;i++){const a=r.z-5+i*.5,b=a+.5,p=[[x,groundHeight(x,a),a],[x,h(x,a),a],[x,h(x,b),b],[x,groundHeight(x,b),b]];for(let k of [0,1,2,0,2,3])m.a.push(...p[k],side,0,0,.62,.40,.19);}}const z=r.z+r.dir*5,a=r.x-r.width/2,b=r.x+r.width/2,p=[[a,groundHeight(a,z),z],[b,groundHeight(b,z),z],[b,h(b,z),z],[a,h(a,z),z]];for(let k of [0,1,2,0,2,3])m.a.push(...p[k],0,0,r.dir,.62,.40,.19);}
function tiltCabMesh(m,start,x,z,yaw,base,pose){const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pose.pitch),sp=Math.sin(pose.pitch),cr=Math.cos(pose.roll),sr=Math.sin(pose.roll);const rotate=(a,b,c)=>{let u=a*co-c*si,v=a*si+c*co,y=b*cp-v*sp,w=b*sp+v*cp,q=u*cr-y*sr,h=u*sr+y*cr;return [q*co+w*si,h,-q*si+w*co];};for(let i=start;i<m.a.length;i+=9){const p=rotate(m.a[i]-x,m.a[i+1]-base-.65,m.a[i+2]-z),n=rotate(m.a[i+3],m.a[i+4],m.a[i+5]);m.a[i]=x+p[0];m.a[i+1]=pose.y+.65+p[1];m.a[i+2]=z+p[2];m.a[i+3]=n[0];m.a[i+4]=n[1];m.a[i+5]=n[2];}}

function facadeDetails(m,x,y,z,w,d,h,type,k,trim){
 const roadFace=z>=0?1:-1;const front=z+roadFace*(d/2+.065);
 // Distinct silhouettes without extending into the driving network.
 if(type==='tower'||type==='hotel'){
  for(let i=1;i<=Math.floor(h/5);i++){let yy=y+i*5-.15;m.box(x,yy,z,w+.24,.16,d+.24,trim);}
  m.box(x-w*.25,y+h+.42,z+d*.22,w*.18,.8,d*.22,'657e83');
  if(type==='tower')m.box(x,y+h+2.7,z,.12,3,.12,'b1c6c7');
 }
 if(type==='market'||type==='hotel'){
  for(let a of [-1,1]){m.box(x+a*w*.29,y+.45,front,w*.23,2.1,.10,'31586c');m.box(x+a*w*.29,y+.58,front+roadFace*.07,w*.16,.44,.10,k%2?'ebbd63':'d77e5e');}
  m.box(x,y+3.45,front,w*.64,.78,.2,'294b60');
  for(let i=-3;i<=3;i++)m.box(x+i*.55,y+3.66,front+roadFace*.12,.34,.30,.06,i%3?'f9dc88':'f2e7c9');
 }
 if(type==='villa'){for(let a of [-1,1])m.box(x+a*w*.25,y+1.35,front,.12,1.45,.12,trim);m.box(x,y+.22,front,w*.72,.16,.32,'f2dbb9');}
 if(type==='port'||type==='garage'){for(let i=0;i<4;i++)m.box(x,y+.35+i*.55,front,w*.58,.07,.08,'a8b8b8');m.box(x+w*.34,y+2.8,front,.65,.45,.12,'e6b65d');}
}
function coastalDetails(m){
 // Distant decorative scenery only; navigation and collision geometry are untouched.
 for(let i=0;i<8;i++){const x=-190+i*54,z=237+(i%2)*12;const c=i%2?'e5e7db':'f8edd6';m.box(x,-.25,z,3.8,.65,9.3,'4c7085');m.box(x,.4,z,3.3,.55,7.8,c);m.box(x,.94,z+.6,2.1,1.05,3.0,'c2d7d9');m.box(x,1.98,z+.6,2.2,.12,3.2,c);}
 for(let i=0;i<12;i++){const x=-246+i*43,z=263+(i%3)*7; m.box(x,-.59,z,22,.03,.35,'9bd4dc');}
 for(let i=0;i<9;i++){let x=-215+i*53,z=-238+(i%3)*5,h=12+(i%4)*5;frustum3(m,x,-.4,z,25,11,h,'83a6a0',7);}
 for(const b of BLOCKS){let x=b.x+(b.shortcut?12:0),z=b.z+18,y=groundHeight(x,z);m.box(x,y,z,.8,.85,.7,'496a65');m.box(x,y+.85,z,.85,.12,.75,'a9b5a2');}
}
function cabEffects(m,s){
 const c=s.car,co=Math.cos(c.yaw),si=Math.sin(c.yaw),slip=Math.abs(Math.atan2(Math.sin(c.yaw-c.travelYaw),Math.cos(c.yaw-c.travelYaw)));
 if(c.airborne)return;
 if(s.boost>0){for(let i=0;i<6;i++){let d=2.6+i*.8,x=c.x-si*d+co*(i%2?.8:-.8),z=c.z+co*d+si*(i%2?.8:-.8),y=groundHeight(x,z);m.box(x,y+.18,z,.12,.10,.9,i<3?'ffce69':'d6e5e2',-c.yaw);}}
 if(slip>.09&&Math.abs(c.v)>11){for(let i=0;i<5;i++){let d=2+i*.55,x=c.x-si*d+co*(i%2?.8:-.8),z=c.z+co*d+si*(i%2?.8:-.8),y=groundHeight(x,z);frustum3(m,x,y+.08+i*.08,z,.17+i*.055,.12+i*.045,.22,'bdc9c7',5);}}
}
