import * as T from 'three';
import {mesh,batch,bakeColours} from '../vehicles/surfaces.js';

const palette=(colors,id)=>new T.MeshStandardMaterial({color:colors[id%colors.length],roughness:.83});
// Elliptical sections describe jaw, brow, neck, shoulder, waist, cuff and instep.
// Sections may shift forwards or sideways to break rotational symmetry.
function volume(parent,m,sections,segments=12){
 const g=new T.LatheGeometry(sections.map(([y,w])=>new T.Vector2(w,y)),segments);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const [,w,d,z=0,x=0]=sections[i%sections.length];
  p.setXYZ(i,p.getX(i)+x,p.getY(i),p.getZ(i)*d/Math.max(.0001,w)+z);
 }
 g.computeVertexNormals();return mesh(parent,g,m);
}
function oval(parent,m,x,y,z,w,h,d){
 const o=mesh(parent,new T.SphereGeometry(1,10,7),m,x,y,z);o.scale.set(w,h,d);return o;
}
export function buildPerson(id=0,shirt=0xdf805d){
 const root=new T.Group(),n=Math.abs(id)%4,skin=palette([0xb47c55,0xebbb93,0x8e5c46,0xd89974],n),cloth=palette([shirt],0),pants=palette([0x304c64,0xe3c7a1,0x426e69,0x494560],n),hair=palette([0x362a27,0x62402e,0x352c2e,0x524b49],n),shoe=palette([0x3c3934,0x804d34],n),linen=palette([0xffdf9f,0xf5ebd0],n);
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
 const torso=new T.Group();root.add(torso);const build=[.96,1.08,.88,1.12][n];
 volume(torso,cloth,[[.77,.17,.12],[.81,.22,.155],[.95,.19,.15],[1.15,.23,.17],[1.27,.248,.15],[1.32,.19,.123],[1.34,.09,.08]]).scale.x=build;
 volume(torso,skin,[[1.27,.076,.077],[1.40,.082,.08]]);
 // A folded collar, contrasting placket and breast pocket.
 for(const s of [-1,1]){
  const lapel=mesh(torso,new T.ConeGeometry(.065,.14,3),linen,s*.068,1.263,-.12);lapel.rotation.z=Math.PI+s*.34;
 }
 mesh(torso,new T.BoxGeometry(.061,.069,.011),linen,.115,1.165,-.137);
 const head=new T.Group();head.position.y=1.34;torso.add(head);
 volume(head,skin,[[.005,.045,.045,-.025],[.043,.098,.091,-.025],[.101,.132,.122,-.012],[.183,.15,.142],[.255,.151,.137,.008],[.304,.128,.116,.018],[.338,.065,.068,.018],[.347,.004,.004,.018]]);
 for(const s of [-1,1]){
  oval(head,skin,s*.146,.159,0,.027,.049,.028);
  oval(head,hair,s*.061,.189,-.129,.018,.012,.008);
  const brow=oval(head,hair,s*.061,.212,-.129,.037,.009,.009);brow.rotation.z=s*.1;
 }
 oval(head,skin,0,.154,-.146,.036,.047,.033);
 oval(head,hair,0,.090,-.132,.033,.005,.006);
 const crest=[.044,.018,.075,.01][n];
 volume(head,hair,[[.215,.146,.135,.015],[.255,.157,.148,.012],[.318,.153,.143,.016],[.356+crest,.108,.103,.015,-.022],[.367+crest,.004,.005,.019,-.046]]);
 for(const s of [-1,1])oval(head,hair,s*.132,.22,.067,.041,.067,.078);
 if(n===0)oval(head,hair,0,.20,.16,.096,.091,.088);
 if(n===1){volume(head,linen,[[.301,.21,.195],[.316,.214,.197],[.322,.151,.142],[.386,.122,.115],[.393,.004,.004]]);}
 if(n===2){for(const s of [-1,1])oval(head,hair,s*.069,.186,-.14,.055,.033,.014);mesh(head,new T.BoxGeometry(.049,.009,.016),hair,0,.19,-.146);}
 bakeColours(head,fabric);batch(torso);bakeColours(torso,fabric,cloth);
 const limbs=[];
 for(const side of [-1,1]){
  const leg=new T.Group();leg.position.set(side*.108,.79,0);root.add(leg);
  volume(leg,pants,[[-.39,.082,.08],[-.30,.094,.1],[-.05,.106,.114],[0,.095,.092]]);
  const shin=new T.Group();shin.position.y=-.37;leg.add(shin);
  volume(shin,pants,[[-.32,.064,.061],[-.18,.075,.075,.01],[0,.082,.079]]);
  volume(shin,shoe,[[-.405,.076,.137,-.048],[-.38,.081,.152,-.057],[-.33,.079,.12,-.036],[-.296,.063,.071]]);
  bakeColours(shin,fabric);bakeColours(leg,fabric);leg.userData.joint=shin;limbs.push(leg);
  const arm=new T.Group();arm.position.set(side*.213*build,1.258,0);root.add(arm);
  volume(arm,cloth,[[-.17,.085,.081,0,side*.039],[-.08,.091,.095,0,side*.027],[.012,.076,.077]]);
  volume(arm,skin,[[-.245,.054,.056,.002,side*.05],[-.147,.068,.066,0,side*.04]]);
  const elbow=new T.Group();elbow.position.set(side*.052,-.235,0);arm.add(elbow);
  volume(elbow,skin,[[-.247,.035,.038,-.045],[-.22,.048,.045,-.041],[-.17,.035,.035,-.03],[-.073,.055,.057,-.015],[0,.054,.056]]);
  bakeColours(elbow,fabric);batch(arm);bakeColours(arm,fabric,cloth);arm.userData.joint=elbow;limbs.push(arm);
 }
 root.scale.setScalar(.91+(id%5)*.043);root.userData={baseScale:root.scale.x,cloth,limbs,torso};return root;
}
export function animatePerson(root,phase=0,waiting=false,evading=false,time=0){
 const {limbs:[l,a,r,b],torso}=root.userData;
 const stride=waiting?0:Math.sin(phase),amp=evading?.82:.48;
 l.rotation.x=stride*amp;r.rotation.x=-stride*amp;a.rotation.x=-stride*amp;b.rotation.x=stride*amp;
 l.userData.joint.rotation.x=-Math.max(0,-stride)*amp;r.userData.joint.rotation.x=-Math.max(0,stride)*amp;
 torso.rotation.y=stride*.075;torso.position.y=waiting?.004*Math.sin(time*2):.016*(1-Math.cos(phase*2));
 const resting=waiting&&Math.floor(time/5)%4===2;
 a.rotation.z=evading?.8:.08;b.rotation.z=waiting?(resting?-.45:-2.3-Math.sin(time*5)*.18):evading?-.8:-.08;
 a.userData.joint.rotation.x=evading?.83:.16;b.userData.joint.rotation.x=waiting?.5:evading?.83:.16;
}
