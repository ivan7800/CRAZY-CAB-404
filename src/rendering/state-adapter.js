// Presentation-only event edges. Never owns fares, passenger decisions or physics.
export class VisualEvents{
 reset(){this.session=null;this.previous=null;}
 read(s){
  const now={job:s.job?{from:s.job.from,to:s.job.to,profile:s.job.profile}:null,rides:s.rides,impacts:s.audioImpacts,airborne:s.car.airborne,boost:s.boost>0};
  if(this.session!==s){this.session=s;this.previous=now;return [];}
  const old=this.previous,events=[];
  if(!old.job&&now.job)events.push({type:'pickup',...now.job});
  if(old.job&&!now.job&&now.rides>old.rides)events.push({type:'delivery',...old.job,receipt:s.lastReceipt});
  if(now.impacts>old.impacts)events.push({type:'collision'});
  if(!old.airborne&&now.airborne)events.push({type:'jump'});
  if(old.airborne&&!now.airborne)events.push({type:'landing'});
  if(now.boost&&!old.boost)events.push({type:'turbo'});
  this.previous=now;return events;
 }
}
