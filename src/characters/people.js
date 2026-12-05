import * as T from 'three';
export function buildPerson(id=0,shirt=0xdf805d){
 const root=new T.Group(),skin=new T.MeshStandardMaterial({color:[0xb27b55,0xebbb93,0x89583e,0xd99770][id%4],roughness:.85}),cloth=new T.MeshStandardMaterial({color:shirt,roughness:.95}),pants=new T.MeshStandardMaterial({color:[0x344f63,0xe6cf9e,0x557a71,0x4c4561][id%4],roughness:.9}),hair=new T.MeshStandardMaterial({color:[0x302a2b,0x4b3027,0xb47c3e,0x222c36][id%4],roughness:.95});
 const mesh=(g,m,x,y,z)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;root.add(a);return a;};
 mesh(new T.CapsuleGeometry(.21,.36,3,7),cloth,0,1.01,0).scale.z=.76;
 mesh(new T.SphereGeometry(.185,10,7),skin,0,1.57,0).scale.set(.90,1.15,.90);
 mesh(new T.SphereGeometry(.19,10,6,0,Math.PI*2,0,Math.PI*.6),hair,0,1.63,.02);
 if(id%3===0){mesh(new T.CylinderGeometry(.22,.23,.09,12),cloth,0,1.76,0);mesh(new T.CylinderGeometry(.28,.28,.025,12),cloth,0,1.72,0);}
 if(id%4===0)mesh(new T.SphereGeometry(.18,8,6),hair,0,1.49,.12).scale.set(.9,1.2,.7);
 const limbs=[];
 for(const side of [-1,1]){
  const leg=new T.Group();leg.position.set(side*.115,.79,0);root.add(leg);let m=new T.Mesh(new T.CapsuleGeometry(.085,.45,2,6),pants);m.position.y=-.31;leg.add(m);m=new T.Mesh(new T.SphereGeometry(.11,7,5),pants);m.position.set(0,-.68,-.06);m.scale.set(1,.65,1.6);leg.add(m);limbs.push(leg);
  const arm=new T.Group();arm.position.set(side*.24,1.22,0);root.add(arm);m=new T.Mesh(new T.CapsuleGeometry(.065,.35,2,6),skin);m.position.y=-.22;arm.add(m);limbs.push(arm);
 }
 // Eye line is deliberately restrained at driving distance.
 mesh(new T.BoxGeometry(.24,.045,.045),hair,0,1.60,-.155);
 if(id%5===1)mesh(new T.BoxGeometry(.31,.38,.14),pants,0,1.05,.20);
 root.scale.setScalar(.90+(id%5)*.045);root.userData.baseScale=root.scale.x;root.userData.cloth=cloth;root.userData.limbs=limbs;return root;
}
export function animatePerson(root,phase=0,waiting=false,evading=false,time=0){
 const [l,a,r,b]=root.userData.limbs;l.rotation.x=Math.sin(phase)*.48;r.rotation.x=-Math.sin(phase)*.48;a.rotation.x=-Math.sin(phase)*.42;b.rotation.x=Math.sin(phase)*.42;
 if(waiting){const impatient=Math.floor(time/5)%4===2;b.rotation.z=impatient?-.55:-2.3-Math.sin(time*5)*.18;b.rotation.x=impatient?-.55:-.2;a.rotation.x=impatient?-.55:-.12;a.rotation.z=impatient?.35:.08;}
 else {b.rotation.z=evading?-.8:-.08;a.rotation.z=evading?.8:.08;}
}
