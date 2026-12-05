import {passengerProfile} from './customers.js';
import {SIGNALS,signalGreen} from './traffic.js';
import {Mesh} from './gl.js';import {GRID,ROAD,LIMIT,STOPS,BLOCKS,SHORTCUT_WIDTH,groundHeight} from './model.js';
const styles={villa:['e8ba91','c47852'],market:['e9bd73','df6c45'],tower:['a4cbd2','397d95'],hotel:['f1d8b0','57a7aa'],garage:['b9b4a1','9a6145'],port:['c6a887','477a91']};
function platform(m,x,z,w,d,c,lift=.04){m.surface(x,z,w,d,(a,b)=>groundHeight(a,b)+lift,c,3);}
function fixed(m,x,z,w,d,h,c){let y=groundHeight(x,z),lo=Math.min(groundHeight(x,z-d/2),groundHeight(x,z+d/2));m.box(x,lo-.05,z,w,y-lo+h+.05,d,c);return y+h;}
function tree(m,x,z){let y=groundHeight(x,z);m.box(x,y,z,.48,5.2,.48,'957450');for(let i=0;i<7;i++){let a=i*Math.PI*2/7;m.box(x+Math.sin(a)*1.25,y+5,z+Math.cos(a)*1.25,.68,.26,3.2,i%2?'398e67':'4da577',a);}}
function landmark(m,x,z,w,d,type,k){let [c,trim]=styles[type],h=type==='tower'?26+(k%4)*5:type==='hotel'?19+(k%3)*3:type==='villa'?7:type==='port'?6:type==='garage'?5:10+(k%3)*3;let y=fixed(m,x,z,w,d,.38,'b5a68e');m.box(x,y,z,w,h,d,c).box(x,y+h,z,w+.5,.4,d+.5,trim);if(type==='villa'){for(let i=0;i<4;i++)m.box(x,y+h+.4+i*.44,z,w-i*1.6,.46,d-i*1.6,'b66a4d');}else if(type==='tower'||type==='hotel'){m.box(x,y+h+.4,z,w*.62,2,d*.6,trim).box(x,y+h+2.4,z,w*.25,.45,d*.25,'f3e5c4');}else if(type==='port'){m.box(x,y+h+.4,z,w*.85,.6,d*.75,'547986');}for(let yy=2.3;yy<h-1;yy+=3.1){for(let u=-w/2+1.5;u<w/2-1;u+=2.9)for(let sign of [-1,1])m.box(x+u,y+yy,z+sign*(d/2+.03),1.6,1.35,.07,'476b83');for(let u=-d/2+1.5;u<d/2-1;u+=3.1)for(let sign of [-1,1])m.box(x+sign*(w/2+.03),y+yy,z+u,.07,1.35,1.7,'476b83');}m.box(x,y,z+d/2+.06,2.4,2.4,.11,'304d5e');if(type==='market'||type==='hotel'){for(let i=0;i<5;i++)m.box(x+(i-2)*w*.15,y+2.8,z+d/2+.6,w*.15,.22,1.45,i%2?'f5e1b5':trim);m.box(x,y+3.4,z+d/2+.09,w*.62,.85,.18,trim);}if(type==='garage'||type==='port')m.box(x,y,z+d/2+.1,w*.6,3,.12,'51666a');}
function park(m,b){let {x,z,shortcut}=b;for(let side of [-1,1]){let xx=x+side*(shortcut?12:9);platform(m,xx,z,shortcut?14:18,34,b.type==='plaza'?'d9ba8b':'71a46f',.08);for(let dz of [-12,12])tree(m,xx,z+dz);let y=groundHeight(xx,z);m.box(xx,y+.08,z,3,.45,3,'d9d2bd').box(xx,y+.55,z,2.4,.12,2.4,'48a9c2');m.box(xx,y+.1,z+6,3,.65,.6,'a36b45');}if(!shortcut)platform(m,x,z,2,34,'eee2bf',.11);}
export function city(){let m=new Mesh();m.box(0,-1.2,0,550,.4,550,'3a98b4');platform(m,0,0,358,358,'495761',0);for(let i=-3;i<=3;i++){let p=i*GRID;for(let t=-LIMIT+7;t<LIMIT;t+=8){if(roadDistanceLocal(t)<12)continue;platform(m,p,t,.18,3.4,'efc65e',.026);platform(m,t,p,3.4,.18,'efc65e',.026);}for(let a of [-1,1]){platform(m,p+a*(ROAD/2-.6),0,.14,348,'d4d8d1',.03);platform(m,0,p+a*(ROAD/2-.6),348,.14,'d4d8d1',.03);}}
for(let b of BLOCKS){let {x,z,type,shortcut}=b;platform(m,x,z,40,40,'d1c7b1',.065);if(type==='park'||type==='plaza')park(m,b);else {for(let a of [-1,1])for(let q of [-1,1])landmark(m,x+a*(shortcut?12:9),z+q*9,shortcut?10.4:14,14,type,b.i*6+b.j+q+a);for(let a of [-17,17])for(let q of [-17,17])tree(m,x+a,z+q);}if(shortcut){platform(m,x,z,SHORTCUT_WIDTH,GRID-ROAD,'68757a',.10);for(let t=-15;t<=15;t+=6)platform(m,x,z+t,.22,2.1,'ffce57',.13);for(let a of [-1,1]){let xx=x+a*5.2;platform(m,xx,z,.26,40,'f6cf63',.12);for(let zz of [z-17,z+17]){let y=groundHeight(xx,zz);m.box(xx,y,zz,.28,1.15,.28,'f3a43e');}}}for(let a of [-19,19]){let xx=x+a,y=groundHeight(xx,z);m.box(xx,y,z,.18,4,.18,'596368').box(xx,y+4,z,.85,.18,.4,'f5e6b2');}}
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){let X=i*GRID,Z=j*GRID;for(let k=-3;k<=3;k++){platform(m,X+k*2,Z+10,1.1,2.1,'d9d9cf',.035);platform(m,X+k*2,Z-10,1.1,2.1,'d9d9cf',.035);}}
// Sea-facing piers and cranes, outside playable boundaries.
for(let x of [-130,-66,66,130]){m.box(x,-.2,194,16,.6,30,'a88d6c');for(let q of [-6,6])m.box(x+q,-.8,203,.8,1.6,.8,'75614d');m.box(x,0,188,1.2,15,1.2,'c89043').box(x+6,14.4,188,13,.8,.8,'c89043').box(x+12,9.5,188,.12,5,.12,'525b5b');}m.box(151,0,202,5,14,5,'e9e0ca').box(151,14,202,6,2,6,'d16c50').box(151,16,202,4,2,4,'fff0ad');return m;}
function roadDistanceLocal(t){return Math.abs(t-Math.round(t/GRID)*GRID);}
export function vehicle(m,x,z,yaw,c,taxi=false,kind='sedan'){let base=groundHeight(x,z),scale=kind==='compact'?.84:1,co=Math.cos(yaw),si=Math.sin(yaw);let box=(dx,y,dz,w,h,d,col)=>m.box(x+dx*co+dz*scale*si,y+base,z-dx*si+dz*scale*co,w,h,d*scale,col,yaw);box(0,.025,0,2.7,.025,4.9,'323e43');box(0,.46,0,2.05,.65,4.25,c);box(0,1.1,.25,1.7,.73,1.95,'314d60');box(0,1.8,.25,1.75,.12,1.8,c);box(0,.9,-1.45,1.98,.2,1.05,c);for(let a of [-1,1]){for(let b of [-1.4,1.35])box(a*.99,.16,b,.4,.7,.79,'202830');box(a*.67,.65,-2.14,.42,.25,.07,'fff2c6');box(a*.67,.66,2.14,.42,.2,.08,'eb4f41');}box(0,.42,-2.2,1.8,.18,.12,'d0d5d5');box(0,.42,2.2,1.8,.18,.12,'d0d5d5');if(kind==='van'){box(0,1.1,.55,1.96,1.15,2.7,c);box(0,2.25,.55,1.97,.1,2.7,c);}if(taxi){box(0,1.95,.25,.85,.3,.43,'fff4bd');for(let i=-3;i<=3;i++)for(let a of [-1,1])box(a*1.038,.78,i*.27,.035,.16,.22,i%2?'202830':'fff0bf');}}
export function actors(s){let m=new Mesh();for(let t of s.traffic)vehicle(m,t.x,t.z,-t.yaw,t.color,false,t.kind);for(let p of s.pedestrians)walkingPerson(m,p);for(let p of SIGNALS)signalMesh(m,p,s.elapsed);vehicle(m,s.car.x,s.car.z,-s.car.yaw,'ffca28',true);let ids=s.job?[s.job.to]:s.available;for(let id of ids){let p=STOPS[id],base=groundHeight(p.x,p.z),c=s.job?'39e9a1':passengerProfile(s,id).color;for(let i=0;i<16;i++){let a=i*Math.PI/8;m.box(p.x+Math.sin(a)*4.3,groundHeight(p.x+Math.sin(a)*4.3,p.z+Math.cos(a)*4.3)+.045,p.z+Math.cos(a)*4.3,1.45,.08,.23,c,a+Math.PI/2);}let y=base+3.0+Math.sin(s.elapsed*3)*.25;m.box(p.x,y,p.z,.8,.8,.8,c,Math.PI/4+s.elapsed);if(!s.job){m.box(p.x,base+.15,p.z,.48,1.1,.43,passengerProfile(s,id).color).box(p.x,base+1.27,p.z,.45,.45,.45,'d8a277');for(let a of [-1,1])m.box(p.x+a*.14,base,p.z,.18,.54,.2,'363e4b');}}return m;}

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
