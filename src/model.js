import {CAB_MODES,TRIAL_ROUTE,STUNT_GOAL,getDriver,normalizeMode,createChallenge,challengeTarget,challengeTick} from './legends.js';
import {roadLift,createStunts,tickStunts,stuntEvent,breakStunts,advanceJump,updateSuspension} from './stunts.js';
import {offerFor,createOfferMap,passengerProfile,chooseDestination,makeRide,rideImpact,awardTip,rideProgress,settleRide} from './customers.js';
import {createTraffic,advanceTraffic,createPedestrians,advancePedestrians} from './traffic.js';
export const GRID=58, ROAD=18, LIMIT=174;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const roadDistance=v=>Math.abs(v-Math.round(v/GRID)*GRID);
// A hand-authored district plan; each cell is one city block (north to south).
const plan=[
 ['villa','park','villa','villa','hotel','park'],
 ['villa','market','park','hotel','villa','market'],
 ['market','market','tower','plaza','tower','market'],
 ['garage','tower','plaza','tower','market','hotel'],
 ['garage','market','park','market','hotel','park'],
 ['port','port','port','plaza','port','hotel']
];
const shortcutCells=new Set(['0,1','2,0','1,1','4,2','3,3','0,4','2,4','4,5']);
export const BLOCKS=plan.flatMap((row,j)=>row.map((type,i)=>({x:(i-2.5)*GRID,z:(j-2.5)*GRID,i,j,type,shortcut:shortcutCells.has(`${i},${j}`)})));
export const SHORTCUT_WIDTH=10;
export const DISTRICTS=['Altos de Riviera','Riviera','Centro comercial','Downtown','Sunset','Puerto de Palm Bay'];
export function district(z){return DISTRICTS[clamp(Math.floor(z/GRID+3),0,5)];}
// Elevation in metres. Continuous, smoothly joined slopes from harbour to hills.
const grades=[[-178,18],[-145,18],[-116,13],[-58,8],[0,5],[58,2],[116,0],[178,0]];
export function groundHeight(x,z){for(let i=1;i<grades.length;i++){let [a,h]=grades[i-1],[b,k]=grades[i];if(z<=b){let t=clamp((z-a)/(b-a),0,1);return h+(k-h)*t*t*(3-2*t);}}return 0;}
export function blocked(x,z,r=1.35){if(Math.abs(x)>LIMIT+4||Math.abs(z)>LIMIT+4)return true;if(roadDistance(x)<=ROAD/2-r||roadDistance(z)<=ROAD/2-r)return false;return !BLOCKS.some(b=>b.shortcut&&Math.abs(x-b.x)<=SHORTCUT_WIDTH/2-r&&Math.abs(z-b.z)<=GRID/2);}
// Road-following distance between stops on the original road network; conservative
// for shortcuts (which can reduce the actual drive). Stops sit on a main road.
export function routeDistance(a,b){let access=p=>{let gx=Math.round(p.x/GRID)*GRID,gz=Math.round(p.z/GRID)*GRID;return Math.abs(p.x-gx)<.01?[[gx,Math.floor(p.z/GRID)*GRID],[gx,Math.ceil(p.z/GRID)*GRID]]:[[Math.floor(p.x/GRID)*GRID,gz],[Math.ceil(p.x/GRID)*GRID,gz]];};if((a.x===b.x&&roadDistance(a.x)<.01)||(a.z===b.z&&roadDistance(a.z)<.01))return dist(a,b);return Math.min(...access(a).flatMap(u=>access(b).map(v=>Math.abs(a.x-u[0])+Math.abs(a.z-u[1])+Math.abs(u[0]-v[0])+Math.abs(u[1]-v[1])+Math.abs(b.x-v[0])+Math.abs(b.z-v[1]))));}
export const STOPS=[[-116,-29,'Mercado del puerto'],[-58,-87,'Hotel Riviera'],[0,-145,'Mirador de las palmeras'],[58,-29,'Galería Coral'],[116,29,'Club Sunset'],[0,87,'Estación Central'],[-116,87,'Café Pacífico'],[58,145,'Paseo marítimo'],[-29,0,'Plaza del Sol'],[145,-58,'Cines Neón'],[-145,58,'Taller Westside'],[29,116,'Parque Azul'],[-87,-116,'Biblioteca'],[87,58,'Centro comercial'],[0,-29,'Terminal Palm Bay'],[-145,-174,'Mirador del norte'],[29,-116,'Villa Riviera'],[145,-116,'Jardines del faro'],[-174,-29,'Mercado Westside'],[174,29,'Hotel Oceanview'],[-29,174,'Terminal marítima'],[-145,116,'Astillero'],[116,145,'Marina Sunset'],[145,174,'Faro de Palm Bay']].map(([x,z,name],id)=>({x,z,name,id}));
export function create(mode='arcade',driverId='mara'){mode=normalizeMode(mode);const driver=getDriver(driverId),challenge=createChallenge(mode);return {mode,driver,challenge,recorded:false,phase:'playing',time:CAB_MODES[mode].seconds,cash:0,rides:0,car:{x:0,z:-5,yaw:0,travelYaw:0,v:0,y:groundHeight(0,-5),vy:0,airborne:false,airTime:0,airTurn:0,airHit:false,pitch:0,roll:0},stunts:createStunts(),audioImpacts:0,job:null,available:[0,1,3,5,8,14],offers:createOfferMap([0,1,3,5,8,14]),stats:{completed:0,failed:0,stars:0,tips:0,bestRide:0},lastReceipt:null,sequence:0,boost:0,cooldown:0,notice:'Detente junto a un pasajero',messageTime:0,combo:0,elapsed:0,traffic:createTraffic(),pedestrians:createPedestrians(BLOCKS)};}
export function target(s){if(s.challenge)return challengeTarget(s,STOPS);if(s.job)return STOPS[s.job.to];return s.available.map(i=>STOPS[i]).sort((a,b)=>dist(s.car,a)-dist(s.car,b))[0];}
export function markerIds(s){if(s.challenge)return s.challenge.type==='trial'&&!s.challenge.won?[TRIAL_ROUTE[s.challenge.index]]:[];return s.job?[s.job.to]:s.available;}
export function markerColor(s,id){return s.challenge?'69dfff':s.job?'39e9a1':passengerProfile(s,id).color;}
export function notify(s,msg){s.notice=msg;s.messageTime=3;}
export function step(s,input,dt){if(s.phase!=='playing')return;dt=clamp(Number.isFinite(dt)?dt:0,0,.05);if(!dt)return;s.elapsed+=dt;s.time=Math.max(0,s.time-dt);if(s.time===0){if(s.job){s.stats.failed++;s.job=null;s.combo=0;}s.phase='ended';return;}s.messageTime=Math.max(0,s.messageTime-dt);s.cooldown=Math.max(0,s.cooldown-dt);s.boost=Math.max(0,s.boost-dt);let c=s.car,st=s.stunts;tickStunts(st,dt);const prev={x:c.x,z:c.z,yaw:c.yaw};
if(input.boost&&!st.boostHeld&&s.cooldown===0&&c.v>5&&!c.airborne){s.boost=1.2;s.cooldown=4;st.dashes++;stuntEvent(st,'CRAZY DASH',35);notify(s,'¡CRAZY DASH!');}st.boostHeld=!!input.boost;
let throttle=clamp(Number.isFinite(input.throttle)?input.throttle:0,-1,1),top=(s.boost>0?47:32)*s.driver.speed,accel=throttle>0?(s.boost>0?32:16)*s.driver.accel*throttle:throttle<0?(c.v>0?-29:-9)*s.driver.brake*(-throttle):0;
c.v=clamp(c.v+accel*dt,-10,top);c.v*=Math.exp(-dt*(throttle===0?1.9:.24));
const drifting=!!input.drift&&!c.airborne&&Math.abs(c.v)>9;if(drifting)c.v*=Math.exp(-dt*.36);
let steer=clamp(Number.isFinite(input.steer)?input.steer:0,-1,1);c.yaw=wrap(c.yaw+steer*dt*s.driver.steer*(c.airborne?1.15:drifting?2.25:1.65)*clamp(Math.abs(c.v)/7,0,1)*Math.sign(c.v));
let slope=(groundHeight(c.x,c.z-Math.cos(c.yaw)*2)-groundHeight(c.x,c.z+Math.cos(c.yaw)*2))/4;
if(!c.airborne)c.v=clamp(c.v-7*slope*dt*Math.min(1,Math.abs(c.v)),-10,top);
if(!drifting&&!c.airborne)c.travelYaw=c.yaw;else c.travelYaw=wrap(c.travelYaw+wrap(c.yaw-c.travelYaw)*(1-Math.exp(-dt*(c.airborne?1.3:3.1))));
let nx=c.x+Math.sin(c.travelYaw)*c.v*dt,nz=c.z-Math.cos(c.travelYaw)*c.v*dt,impact=false,impactSpeed=Math.abs(c.v);
if(!blocked(nx,c.z))c.x=nx;else{impact=impactSpeed>7;c.v*=.34;}
if(!blocked(c.x,nz))c.z=nz;else{impact=impact||impactSpeed>7;c.v*=.34;}
const landing=advanceJump(c,prev,dt,groundHeight,impact);updateSuspension(c,steer,throttle,dt,groundHeight,drifting);
if(s.job){rideProgress(s.job,dist(c,STOPS[s.job.to]),dt);if(impact&&rideImpact(s.job))notify(s,'¡Golpe! Comodidad reducida.');}
if(impact){s.audioImpacts++;breakStunts(st);}
if(landing?.type==='launch')notify(s,'¡SALTO!');
if(landing?.type==='land'){if(landing.hard){breakStunts(st);c.v*=.65;if(s.job&&rideImpact(s.job))notify(s,'¡Aterrizaje duro!');}else{st.jumps++;stuntEvent(st,'CRAZY JUMP',landing.points);if(landing.turn>.65){st.turns++;stuntEvent(st,'AIR TURN',45);}if(s.job&&awardTip(s.job,'jump'))s.combo++;notify(s,'¡Aterrizaje limpio!');}}
if(drifting&&Math.abs(steer)>.2&&Math.abs(c.v)>13&&!impact){st.driftTime+=dt;if(st.driftTime>=.65&&st.driftCooldown===0){st.driftTime=0;st.driftCooldown=2;st.drifts++;stuntEvent(st,'CRAZY DRIFT',45);if(s.job&&awardTip(s.job,'drift'))s.combo++;}}else st.driftTime=0;
advanceTraffic(s.traffic,c,s.elapsed,dt);advancePedestrians(s.pedestrians,c,dt);
st.nearSeen=st.nearSeen.filter(id=>s.traffic.some(t=>t.id===id&&dist(c,t)<9));
for(let t of s.traffic){if(c.airborne&&c.y-groundHeight(c.x,c.z)>2.6)continue;let gap=dist(c,t);if(gap<2.6){if(Math.abs(c.v)>7){s.audioImpacts++;breakStunts(st);if(c.airborne)c.airHit=true;if(s.job&&rideImpact(s.job))notify(s,'¡Golpe! Comodidad reducida.');}c.v*=.88;}else if(gap<4.2&&c.v>16&&!st.nearSeen.includes(t.id)&&st.nearCooldown===0){st.nearSeen.push(t.id);st.nearCooldown=.65;st.near++;stuntEvent(st,'CRAZY NEAR',25);if(s.job&&!s.job.nearIds.includes(t.id)){let tip=awardTip(s.job,'near');if(tip){s.job.nearIds.push(t.id);s.combo++;notify(s,'¡Por los pelos! +'+tip);}}}}

if(s.challenge){const index=s.challenge.index;challengeTick(s,STOPS,dist);if(s.challenge.type==='trial'&&s.challenge.index!==index)notify(s,'Control '+s.challenge.index+'/'+TRIAL_ROUTE.length);return;}
if(s.job){let j=s.job;j.remaining-=dt;if(j.remaining<=0){notify(s,'Cliente perdido. Busca otro.');s.stats.failed++;s.job=null;s.combo=0;}else if(!c.airborne&&dist(c,STOPS[j.to])<5.2&&Math.abs(c.v)<2.8){let receipt=settleRide(j,s.mode);s.lastReceipt=receipt;s.cash+=receipt.total;s.rides++;s.stats.completed++;s.stats.stars+=receipt.stars;s.stats.tips+=receipt.tips;s.stats.bestRide=Math.max(s.stats.bestRide,receipt.total);s.time+=receipt.extraTime;notify(s,`¡Destino alcanzado! +$${receipt.total} · ${receipt.stars}/5 ★`);s.job=null;s.combo=0;}}
else {let p=target(s);if(p&&!c.airborne&&dist(c,p)<5.2&&Math.abs(c.v)<2.8){let profile=passengerProfile(s,p.id),dest=chooseDestination(p,s.sequence,profile,STOPS,dist);s.sequence++;s.job=makeRide(p,dest,profile,routeDistance(p,dest),s.mode);s.job.bestDistance=dist(c,dest);s.available=s.available.filter(i=>i!==p.id);delete s.offers[p.id];let rotation=(s.sequence*7)%STOPS.length;let replacement=Array.from({length:STOPS.length},(_,i)=>STOPS[(i+rotation)%STOPS.length]).find(t=>t.id!==p.id&&t.id!==dest.id&&!s.available.includes(t.id));if(replacement){s.available.push(replacement.id);s.offers[replacement.id]=offerFor(replacement.id,s.sequence);}notify(s,`${profile.line} → ${dest.name}`);}}
}
