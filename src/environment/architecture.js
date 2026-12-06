import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Normalized architectural modules, shared by every matching instance.
function extrude(outline){
 const geometry=new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false,curveSegments:7});
 geometry.translate(0,0,-.5);return geometry;
}
export function architecturalMeshes(){
 const arch=new T.Shape();arch.moveTo(-.5,-.5);arch.lineTo(-.5,.5);arch.lineTo(.5,.5);arch.lineTo(.5,-.5);arch.lineTo(.36,-.5);arch.lineTo(.36,-.06);arch.absellipse(0,-.06,.36,.38,0,Math.PI,false,0);arch.lineTo(-.36,-.5);arch.closePath();
 const roof=new T.Shape();roof.moveTo(-.5,-.5);roof.lineTo(0,.5);roof.lineTo(.5,-.5);roof.closePath();
 const saw=new T.Shape();saw.moveTo(-.5,-.5);saw.lineTo(-.5,.5);saw.lineTo(.5,-.35);saw.lineTo(.5,-.5);saw.closePath();
 const canopy=new T.Shape();canopy.moveTo(-.5,-.5);canopy.lineTo(-.5,.5);canopy.lineTo(.5,-.31);canopy.lineTo(.5,-.5);canopy.closePath();
 return {arcade:extrude(arch),gable:extrude(roof),saw:extrude(saw),awning:extrude(canopy),bay:new RoundedBoxGeometry(1,1,1,2,.28),cypress:new T.LatheGeometry([[0,-.5],[.21,-.43],[.37,-.24],[.44,-.06],[.39,.14],[.24,.33],[.045,.48],[0,.5]].map(v=>new T.Vector2(...v)),9)};
}
export function crown(b,lib,row,x,z,w,d,h,y,k,art){
 const top=y+h,stone=art.trim,ac=art.accent;
 switch(row){
 case 0:
  b.put('gable',0xb76646,x,top+.95,z,w*1.07,2.4,d*1.06);
  for(const s of [-1,1]){b.put('box',0xe8c9a8,x+s*w*.48,top-.05,z,.3,.38,d*1.07);b.put('cypress',0x355d49,x+s*w*.44,y+2.8,z+d*.52,1.42,5.6,1.38,0,0,0,'leaf');}
  break;
 case 1:{
  const xx=x+w*.29,zz=z+d*.30;
  b.put('bay',ac,xx,top-1.6,zz,w*.34,6.6,d*.33);
  for(let i=0;i<3;i++)b.put('bay',stone,xx,top+.45+i*.58,zz,w*(.43-.055*i),.26,d*(.41-.05*i));
  for(let i=-1;i<=1;i++)b.put('box',stone,xx+i*.54,top+.45,zz+d*.163,.22,4-Math.abs(i)*.65,.35);
  break;
 }
 case 2:
  b.put('gable',0x537b72,x,top+.80,z,w*1.035,1.85,d*1.04);
  for(let i=-1;i<=1;i++)b.put('arcade',stone,x+i*w*.30,top-.55,z+d*.48,w*.32,2.25,1.05);
  break;
 case 3:
  b.put('bay',ac,x+w*.17,top+1.25,z,w*.63,2.5,d*.72);
  for(const s of [-1,1])b.put('box',stone,x+s*w*.47,y+h*.54,z,w*.055,h*1.045,d*1.02);
  b.put('cylinder',0xa5c7c8,x+w*.22,top+4,z,.15,4,.15,0,0,0,'metal');
  break;
 case 4:
  for(const s of [-1,1]){
   b.put('gable',s>0?ac:0xba7961,x+s*w*.235,top+.63,z,w*.54,1.55,d*1.045);
   b.put('awning',stone,x+s*w*.24,y+2.6,z+d*.50,w*.45,.68,1.55,Math.PI/2);
  }
  break;
 case 5:
  for(let i=-1;i<=1;i++){
   b.put('saw',0x54858a,x+i*w/3,top+.96,z,w/3,1.94,d*1.015);
   b.put('box',0x8db4ae,x+(i-.48)*w/3,top+.82,z,.09,1.42,d*.93,0,0,0,'glass');
  }
  break;
 }
}

// One sightline per district. All footprints stay inside an existing block.
export function landmark(b,lib,row,x,y,z){
 const cream=0xf6e4c2,jade=0x397a76,clay=0xc16b4b;
 const put=(kind,c,xx,yy,zz,w,h,d,ry=0,rx=0,rz=0,m='stone')=>b.put(kind,c,x+xx,y+yy,z+zz,w,h,d,ry,rx,rz,m);
 if(row===0){
  put('bay',cream,0,4.0,0,3.8,8,3.8);
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])put('arcade',cream,1.48*Math.sin(a),9.35,1.48*Math.cos(a),3.35,2.88,.45,a);
  put('gable',clay,0,11.3,0,4.1,1.36,4.1);
 }else if(row===1){
  for(let i=0;i<3;i++)put('bay',i%2?jade:cream,0,4+i*1.2,0,4.6-i*1.1,8+i*2.4,1.35);
  for(const s of [-1,1])put('box',lib.sign('LIDO', '#994c38'),0,5.3,s*.75,3.45,1.3,.09);
 }else if(row===2){
  for(const s of [-1,1])for(let i=-1;i<=1;i++)put('arcade',cream,i*2.5,1.7,s*2.5,2.5,3.4,.48);
  put('gable',jade,0,4.12,0,8.5,1.7,6.65);put('box',lib.sign('MERCAT'),0,3.04,2.85,4.5,.65,.14);
 }else if(row===3){
  for(let i=0;i<3;i++)put('bay',i%2?jade:cream,0,3.9+i,0,3.8-i,7.8+i*2,3.8-i);
  for(const s of [-1,1]){put('cylinder',0xf3da96,0,9.3,s*1.02,1.37,.13,1.37,0,Math.PI/2);put('box',jade,0,9.48,s*1.12,.075,.36,.06);put('box',jade,.15,9.31,s*1.12,.31,.069,.06);}
 }else if(row===4){
  for(const s of [-1,1])for(const q of [-1,1])put('box',clay,s*1.32,1.8,q*1.25,.25,3.6,.25);
  put('box',cream,0,3.58,0,4.2,.26,3.8);put('bay',jade,0,4.63,0,3.15,2.1,2.6);
  put('box',0x234f62,0,4.83,1.31,2.58,.85,.08);put('gable',clay,0,6.12,0,4.4,1.15,3.95);
 }else{
  for(const s of [-1,1])put('box',jade,s*1.45,3.4,0,.37,6.8,.47);
  put('box',jade,0,6.7,0,3.7,.45,.67);put('box',clay,1.72,7.3,0,3.4,.27,.39,0,0,.39);
  put('box',0x415658,3.18,5.9,0,.055,3.7,.055);
 }
}
