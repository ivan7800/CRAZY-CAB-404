// Deterministic right-hand lane loops and shared signal clock.
export const CAB_GRID=58;
const lane=3, G=CAB_GRID;
const circuits=[[-3,-3,-1,-1],[0,-3,3,-1],[-3,0,-1,3],[0,0,3,3],[-2,-2,2,2],[-3,-2,3,1]];
export const SIGNALS=Array.from({length:25},(_,i)=>({x:(i%5-2)*G,z:(Math.floor(i/5)-2)*G}));
export const TRAFFIC_COLORS=['cd695a','6196b9','d5d8d4','6ea98c','b79ac9','d6a35c'];
const separation=4.8;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function signalGreen(x,z,axis,time){
  if(Math.abs(x)>=3*G||Math.abs(z)>=3*G)return true;
  const phase=((time+((x/G+2)*3+(z/G+2)*5)%14)%14+14)%14;
  return axis==='z'?phase<6:phase>=7&&phase<13;
}
function makeLoop([a,b,c,d]){
  return [{x:a*G+lane,z:b*G+lane},{x:c*G-lane,z:b*G+lane},{x:c*G-lane,z:d*G-lane},{x:a*G+lane,z:d*G-lane}];
}
function sample(path,offset){
  for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length],d=distance(a,b);
    if(offset<d){const q=offset/d;return {x:a.x+(b.x-a.x)*q,z:a.z+(b.z-a.z)*q,next:(i+1)%path.length,yaw:Math.atan2(b.x-a.x,a.z-b.z)};}
    offset-=d;
  }
  return {...path[0],next:1,yaw:Math.PI/2};
}
export function createTraffic(){
  const cars=[];
  for(const [j,rect] of circuits.entries()){
    const path=makeLoop(rect),length=path.reduce((n,a,i)=>n+distance(a,path[(i+1)%4]),0);
    for(let i=0;i<4;i++){
      let offset=(i+.28+j*.07)*length/4,p=sample(path,offset);
      for(let k=0;k<Math.ceil(length/5)&& (cars.some(t=>distance(p,t)<10)||distance(p,{x:0,z:-5})<12);k++)p=sample(path,(offset+=5)%length);
      cars.push({...p,id:cars.length,path,speed:0,cruise:9+(i+j)%5,kind:(i+j)%4===0?'van':(i+j)%4===1?'compact':'sedan',color:TRAFFIC_COLORS[(i+j*2)%6],travel:0,near:false});
    }
  }
  return cars;
}
function stopDistance(t,dx,dz,time){
  const axis=dx?'x':'z',v=dx||dz,along=t[axis],cross=Math.round(t[axis==='x'?'z':'x']/G)*G;
  let gap=Infinity;
  for(let n=-2;n<=2;n++){
    const coord=n*G, ahead=(coord-along)*v;
    if(ahead<7.95||ahead>25)continue;
    const x=axis==='x'?coord:cross,z=axis==='z'?coord:cross;
    if(!signalGreen(x,z,axis,time))gap=Math.min(gap,Math.max(0,ahead-8));
  }
  return gap;
}
export function advanceTraffic(cars,taxi,time,dt){
  const obstacles=[...cars,taxi];
  for(const t of cars){
    const goal=t.path[t.next],d=distance(t,goal);
    if(d<1e-6){t.next=(t.next+1)%4;continue;}
    const dx=Math.abs(goal.x-t.x)>1e-6?Math.sign(goal.x-t.x):0,dz=dx?0:Math.sign(goal.z-t.z);
    const stop=stopDistance(t,dx,dz,time);
    let allowed=Math.min(t.cruise,Math.sqrt(2*5*stop));
    for(const o of obstacles){
      if(o===t)continue;
      const along=(o.x-t.x)*dx+(o.z-t.z)*dz,side=Math.abs((o.x-t.x)*dz-(o.z-t.z)*dx);
      if(along>0&&along<26&&side<2.8)allowed=Math.min(allowed,Math.sqrt(2*5*Math.max(0,along-5.8)));
    }
    t.speed=Math.max(0,Math.min(t.speed+3.4*dt,allowed));
    const move=Math.min(d,t.speed*dt,stop);
    const p={x:t.x+dx*move,z:t.z+dz*move};
    // Yield to occupied space, including perpendicular lanes at junctions.
    if(obstacles.some(o=>o!==t&&distance(p,o)<separation&&distance(p,o)<distance(t,o)-1e-8)){t.speed=0;continue;}
    t.x=p.x;t.z=p.z;t.travel+=move;t.yaw=Math.atan2(dx,-dz);
    if(d-move<1e-6)t.next=(t.next+1)%4;
  }
}
export function createPedestrians(blocks){
  return blocks.flatMap((b,i)=>[-1,1].map((side,j)=>({id:i*2+j,x:b.x-12+((i*7+j*11)%24),z:b.z+side*20,homeX:b.x,homeZ:b.z+side*20,inward:-side,dir:j?1:-1,speed:1.15+(i%4)*.16,alert:0,walk:0,shirt:['347e9b','b85549','e4ad55','685b9e','47917a','e7d9bb'][(i+j)%6]})));
}
export function advancePedestrians(people,taxi,dt){
  for(const p of people){
    const danger=distance(p,taxi)<7&&Math.abs(taxi.v)>3;
    p.alert=danger?1.6:Math.max(0,p.alert-dt);
    const offset=p.alert>0?2.3:0,targetZ=p.homeZ+p.inward*offset;
    p.z+=Math.max(-3*dt,Math.min(3*dt,targetZ-p.z));
    if(p.alert>0&&Math.abs(taxi.x-p.x)>.1)p.dir=Math.sign(p.x-taxi.x);
    const pace=p.speed*(p.alert>0?1.8:1);
    p.x+=p.dir*pace*dt;p.walk+=pace*dt*7;
    if(p.x>p.homeX+14){p.x=p.homeX+14;p.dir=-1;}
    if(p.x<p.homeX-14){p.x=p.homeX-14;p.dir=1;}
  }
}
