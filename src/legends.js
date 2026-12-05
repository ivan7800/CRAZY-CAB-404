// Original driver roster, fixed challenge rules and versioned local progression.
export const CAB_DRIVERS=[
 {id:'mara',name:'Mara Cruz',car:'Golden Classic',color:'ffca28',kind:'sedan',speed:1,accel:1,steer:1,brake:1,bio:'Veterana de Palm Bay. Equilibrio y control.',rides:0,wins:0},
 {id:'nico',name:'Nico Vega',car:'Blue Rocket',color:'37b9e8',kind:'compact',speed:.96,accel:1.13,steer:1.12,brake:1.08,bio:'Repartidor de barrio. Aceleración y agilidad.',rides:0,wins:0},
 {id:'lola',name:'Lola Santos',car:'Coral Cruiser',color:'f37461',kind:'van',speed:.91,accel:.94,steer:.90,brake:1.22,bio:'Conoce cada calle. Frenada y control en las paradas.',rides:3,wins:0},
 {id:'kai',name:'Kai Romero',car:'Mint Phantom',color:'51e1ae',kind:'sport',speed:1.12,accel:1.06,steer:.94,brake:.92,bio:'Especialista en acrobacias. Velocidad a cambio de frenada.',rides:8,wins:1}
];
export const CAB_MODES={arcade:{seconds:180,label:'Arcade'},easy:{seconds:300,label:'Relajado'},free:{seconds:Infinity,label:'Paseo libre'},trial:{seconds:150,label:'Contrarreloj'},stunt:{seconds:120,label:'Acrobacias'}};
export const TRIAL_ROUTE=[14,2,16,3,13,22,20,5];
export const STUNT_GOAL={points:450,jumps:1,drifts:1};
export function getDriver(id){return CAB_DRIVERS.find(d=>d.id===id)||CAB_DRIVERS[0];}
export function normalizeMode(mode){return Object.hasOwn(CAB_MODES,mode)?mode:'arcade';}
export function createChallenge(mode){return mode==='trial'?{type:'trial',index:0,won:false}:mode==='stunt'?{type:'stunt',won:false}:null;}
export function challengeTarget(s,stops){return s.challenge?.type==='trial'?stops[TRIAL_ROUTE[s.challenge.index]]:null;}
export function challengeTick(s,stops,distance){
 const q=s.challenge;if(!q||s.phase!=='playing')return false;
 if(q.type==='trial'){const p=challengeTarget(s,stops);if(p&&!s.car.airborne&&distance(s.car,p)<5.2){q.index++;if(q.index===TRIAL_ROUTE.length)q.won=true;}}
 else q.won=s.stunts.score>=STUNT_GOAL.points&&s.stunts.jumps>=STUNT_GOAL.jumps&&s.stunts.drifts>=STUNT_GOAL.drifts;
 if(q.won)s.phase='ended';
 return q.won;
}
const finiteCount=v=>Number.isFinite(v)?Math.max(0,Math.min(1e9,Math.floor(v))):0;
export function loadProgress(raw){
 let p;try{p=typeof raw==='string'?JSON.parse(raw):raw;}catch{}
 p=p&&typeof p==='object'?p:{};
 const records={};for(const d of CAB_DRIVERS)for(const mode of Object.keys(CAB_MODES)){const key=d.id+':'+mode,r=p.records?.[key];if(r&&typeof r==='object')records[key]={cash:finiteCount(r.cash),style:finiteCount(r.style),rides:finiteCount(r.rides),time:finiteCount(r.time),wins:finiteCount(r.wins)};}
 return {version:1,rides:finiteCount(p.rides),wins:finiteCount(p.wins),turns:finiteCount(p.turns),records};
}
export function driverUnlocked(p,d){return p.rides>=d.rides||(d.wins>0&&p.wins>=d.wins);}
export function driverRequirement(d){return d.rides===0?'Disponible':d.wins>0?d.rides+' carreras o '+d.wins+' desafío ganado':d.rides+' carreras completadas';}
export function recordTurn(p,s){
 if(s.recorded||!(s.phase==='ended'||s.mode==='free'))return false;
 s.recorded=true;p.turns++;p.rides+=Math.max(0,s.rides-(s.savedRides||0));s.savedRides=s.rides;const won=!!s.challenge?.won;if(won)p.wins++;
 const k=s.driver.id+':'+s.mode,r=p.records[k]||{cash:0,style:0,rides:0,time:0,wins:0},elapsed=Math.max(1,Math.round(s.elapsed*1000));
 r.cash=Math.max(r.cash,s.cash);r.style=Math.max(r.style,s.stunts.score);r.rides=Math.max(r.rides,s.rides);
 if(won){r.wins++;r.time=r.time?Math.min(r.time,elapsed):elapsed;}p.records[k]=r;return true;
}

export function checkpointFree(p,s){
 if(s.mode!=='free'||s.recorded)return false;
 const delta=Math.max(0,s.rides-(s.savedRides||0)),k=s.driver.id+':free',r=p.records[k]||{cash:0,style:0,rides:0,time:0,wins:0};
 const changed=delta>0||s.cash>r.cash||s.stunts.score>r.style||s.rides>r.rides;
 if(!changed)return false;
 p.rides+=delta;s.savedRides=s.rides;r.cash=Math.max(r.cash,s.cash);r.style=Math.max(r.style,s.stunts.score);r.rides=Math.max(r.rides,s.rides);p.records[k]=r;return true;
}
