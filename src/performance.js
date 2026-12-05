export const CAB_QUALITY={low:{ratio:.8,fps:30,range:105,detail:.35,shadows:0,label:'LOW · 30 FPS'},medium:{ratio:1,fps:60,range:155,detail:.7,shadows:512,label:'MEDIUM · 60 FPS'},high:{ratio:1.5,fps:60,range:240,detail:1,shadows:1024,label:'HIGH · 60 FPS'},ultra:{ratio:2,fps:60,range:300,detail:1,shadows:2048,label:'ULTRA · 60 FPS'}};
export function qualityKey(key){return Object.hasOwn(CAB_QUALITY,key)?key:'medium';}
export function splitMesh(mesh,size=58){
 const groups=new Map(),a=mesh.a;
 for(let i=0;i<a.length;i+=27){const x=(a[i]+a[i+9]+a[i+18])/3,z=(a[i+2]+a[i+11]+a[i+20])/3,key=Math.floor(x/size)+':'+Math.floor(z/size);let g=groups.get(key);if(!g){g={a:[],min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};groups.set(key,g);}for(let j=i;j<i+27;j+=9){for(let k=0;k<3;k++){g.min[k]=Math.min(g.min[k],a[j+k]);g.max[k]=Math.max(g.max[k],a[j+k]);}for(let k=0;k<9;k++)g.a.push(a[j+k]);}}
 const data=new Float32Array(a.length),chunks=[];let offset=0;for(const g of groups.values()){data.set(g.a,offset);chunks.push({first:offset/9,count:g.a.length/9,min:g.min,max:g.max});offset+=g.a.length;}return {data,chunks};
}
export function frustumPlanes(m){const out=[];for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){const p=[0,1,2,3].map(i=>m[i*4+3]+sign*m[i*4+axis]);out.push(p);}return out;}
export function visibleChunk(box,planes){for(const p of planes){let sum=p[3];for(let i=0;i<3;i++)sum+=p[i]*(p[i]>=0?box.max[i]:box.min[i]);if(sum<0)return false;}return true;}
export function fixedSteps(acc,dt,step=1/60){acc+=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));const count=Math.min(6,Math.floor((acc+1e-9)/step));return {count,remainder:Math.max(0,Math.min(step,acc-count*step)),step};}
export function readPad(pads){const p=Array.from(pads||[]).find(x=>x&&x.connected!==false);const button=i=>Math.max(0,Math.min(1,Number(p?.buttons?.[i]?.value)||0)),axis=Math.max(-1,Math.min(1,Number(p?.axes?.[0])||0));return {connected:!!p,steer:(Math.abs(axis)>.16?Math.sign(axis)*(Math.abs(axis)-.16)/.84:0)+button(15)-button(14),throttle:button(7)-button(6),boost:button(0)>.5,drift:button(2)>.5,pause:button(9)>.5,radio:button(3)>.5};}

export function drawDeadline(now,deadline,fps){const interval=1000/fps;if(!Number.isFinite(deadline))return {draw:true,next:now+interval};if(now+0.25<deadline)return {draw:false,next:deadline};return {draw:true,next:deadline+Math.max(1,Math.floor((now-deadline)/interval)+1)*interval};}
