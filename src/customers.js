// Original arcade passenger economy. Deterministic offers, stable until pickup.
export const PROFILES=[
 {id:'local',name:'Habitual',color:'ffcf32',time:1.10,rate:1,tip:1,impact:8,bonus:0,line:'¡Al destino, por favor!'},
 {id:'urgent',name:'Con prisa',color:'ff784e',time:.80,rate:1.35,tip:1.2,impact:9,bonus:4,line:'¡Voy tarde! ¡Pisa a fondo!'},
 {id:'tourist',name:'Turista',color:'63d9ff',time:1.30,rate:.95,tip:.85,impact:12,bonus:0,line:'¡Quiero llegar de una pieza!'},
 {id:'thrill',name:'Aventurero',color:'e991ff',time:1.00,rate:1.12,tip:1.8,impact:5,bonus:2,line:'¡Enséñame lo que sabes hacer!'},
 {id:'vip',name:'VIP',color:'fff0a0',time:.96,rate:1.75,tip:1.4,impact:16,bonus:6,line:'Puntualidad y buena conducción.'},
 {id:'courier',name:'Mensajero',color:'79e3ab',time:.90,rate:1.22,tip:1.1,impact:10,bonus:3,line:'¡Entrega urgente!'}
];
export const SPECIAL_DESTINATIONS=[2,4,9,19,23];
export function offerFor(id,serial=0){
 const profile=PROFILES[((id+serial*5)%PROFILES.length+PROFILES.length)%PROFILES.length];
 return {id,serial,profile:profile.id};
}
export function customerProfile(id){return PROFILES.find(p=>p.id===id)||PROFILES[0];}
export function passengerProfile(s,id){return customerProfile(s.offers[id]?.profile);}
export function createOfferMap(ids){return Object.fromEntries(ids.map((id,i)=>[id,offerFor(id,i)]));}
export function chooseDestination(origin,serial,profile,stops,distance){
 const pool=stops.filter(p=>p.id!==origin.id&&distance(p,origin)>65);
 const special=pool.filter(p=>SPECIAL_DESTINATIONS.includes(p.id));
 const sorted=(profile.id==='vip'&&special.length?special:pool).slice().sort((a,b)=>a.id-b.id);
 return sorted[serial%sorted.length];
}
export function makeRide(origin,dest,profile,distance,mode){
 const time=Math.max(45,distance/3.3+25)*profile.time+(mode==='easy'?35:0);
 const fare=Math.round((distance*.7+30)*profile.rate);
 return {from:origin.id,to:dest.id,profile:profile.id,remaining:time,budget:time,fare,tips:0,comfort:100,impactCount:0,impactCooldown:0,driftTime:0,driftCooldown:0,nearIds:[],bestDistance:Infinity,progress:0,lastTipProgress:-Infinity,tipLimit:Math.round(fare*.65),events:0};
}
export function rideImpact(j){
 if(j.impactCooldown>0)return false;
 j.impactCooldown=1.5;j.impactCount++;j.comfort=Math.max(0,j.comfort-customerProfile(j.profile).impact);return true;
}
export function awardTip(j,kind){
 // Require forward route progress between stunts, and bound total ride tips.
 if(j.progress-j.lastTipProgress<8)return 0;
 const base=kind==='jump'?12:kind==='drift'?9:5;
 const amount=Math.max(0,Math.min(j.tipLimit-j.tips,Math.round(base*customerProfile(j.profile).tip)));
 if(amount){j.tips+=amount;j.events++;j.lastTipProgress=j.progress;}
 return amount;
}
export function rideProgress(j,distance,dt){
 j.impactCooldown=Math.max(0,j.impactCooldown-dt);
 j.driftCooldown=Math.max(0,j.driftCooldown-dt);
 if(Number.isFinite(j.bestDistance)&&distance<j.bestDistance)j.progress+=j.bestDistance-distance;
 j.bestDistance=Math.min(j.bestDistance,distance);
}
export function settleRide(j,mode){
 const timeBonus=Math.round(Math.max(0,j.remaining)*1.5);
 const comfortBonus=Math.round(j.fare*.2*j.comfort/100);
 const penalty=Math.round(j.fare*.3*(100-j.comfort)/100);
 const total=Math.max(0,j.fare+j.tips+timeBonus+comfortBonus-penalty);
 const stars=Math.max(1,Math.min(5,Math.round((j.comfort*.65+Math.min(1,Math.max(0,j.remaining/j.budget)) *35)/20)));
 return {fare:j.fare,tips:j.tips,timeBonus,comfortBonus,penalty,total,stars,extraTime:(mode==='easy'?20:12)+customerProfile(j.profile).bonus,profile:j.profile};
}
export function driverGrade(stats){
 if(!stats.completed)return 'D';
 const mean=stats.stars/stats.completed;
 const success=stats.completed/Math.max(1,stats.completed+stats.failed);
 const score=mean*success;
 return score>=4.5?'S':score>=3.8?'A':score>=3?'B':score>=2?'C':'D';
}
