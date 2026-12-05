import {CAB_TRACKS,CAB_STEPS,cabNoteHz,cabBeat,normalizeCabVolume,cabSnapshot,cabAudioEvents} from './music.js';
// One context, persistent engine/ambience, bounded short-lived scheduled voices.
export class CabAudio{
 constructor(){this.ctx=null;this.music=.25;this.effects=.45;this.enabled=true;this.track=0;this.step=0;this.next=0;this.playing=false;this.voices=new Set();this.prev=null;this.lastCrash=-Infinity;this.unavailable=false;}
 open(){if(this.unavailable)return false;try{if(!this.ctx){const AudioCtor=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AudioCtor){this.unavailable=true;return false;}const c=this.ctx=new AudioCtor();this.master=c.createGain();this.master.gain.value=.62;this.limiter=c.createDynamicsCompressor();this.limiter.threshold.value=-12;this.limiter.ratio.value=8;this.master.connect(this.limiter).connect(c.destination);this.musicBus=c.createGain();this.fxBus=c.createGain();this.musicBus.gain.value=0;this.fxBus.gain.value=0;this.musicBus.connect(this.master);this.fxBus.connect(this.master);const n=c.createBuffer(1,Math.ceil(c.sampleRate*.8),c.sampleRate),data=n.getChannelData(0);let seed=1977;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;}this.noise=n;this.engine=c.createOscillator();this.engine.type='sawtooth';this.engine.frequency.value=38;this.engineFilter=c.createBiquadFilter();this.engineFilter.type='lowpass';this.engineFilter.frequency.value=170;this.engineGain=c.createGain();this.engineGain.gain.value=0;this.engine.connect(this.engineFilter).connect(this.engineGain).connect(this.fxBus);this.engine.start();this.wind=c.createBufferSource();this.wind.buffer=n;this.wind.loop=true;this.windFilter=c.createBiquadFilter();this.windFilter.type='bandpass';this.windFilter.frequency.value=700;this.windGain=c.createGain();this.windGain.gain.value=0;this.wind.connect(this.windFilter).connect(this.windGain).connect(this.fxBus);this.wind.start();}this.ctx.resume().catch(()=>{});return true;}catch(e){this.unavailable=true;try{this.ctx?.close().catch(()=>{});}catch{}this.ctx=null;return false;}}
 setLevels(music,effects){this.music=normalizeCabVolume(music,.25);this.effects=normalizeCabVolume(effects,.45);}
 stopVoices(group){for(const v of [...this.voices])if(!group||v.group===group){try{v.source.stop();}catch{}this.voices.delete(v);}}
 select(i){const value=Number(i),index=Number.isFinite(value)?Math.floor(value):0;this.track=((index%CAB_TRACKS.length)+CAB_TRACKS.length)%CAB_TRACKS.length;this.step=0;this.next=this.ctx?this.ctx.currentTime+.035:0;this.stopVoices('music');}
 reset(state){this.prev=cabSnapshot(state);this.lastCrash=-Infinity;}
 voice(type,hz,t,dur,amp,bus,group='music',filterHz=0,endHz=0){
  if(!this.ctx||this.voices.size>=96||amp<=0)return;const c=this.ctx;dur=Math.max(.025,Math.min(1.2,dur));const source=type==='noise'?c.createBufferSource():c.createOscillator(),gain=c.createGain();
  if(type==='noise'){source.buffer=this.noise;}else{source.type=type;source.frequency.setValueAtTime(Math.max(20,hz),t);if(endHz)source.frequency.exponentialRampToValueAtTime(Math.max(20,endHz),t+dur);}
  let last=source;if(filterHz){const filter=c.createBiquadFilter();filter.type=type==='noise'?'highpass':'lowpass';filter.frequency.value=filterHz;source.connect(filter);last=filter;}
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.012,dur*.3));gain.gain.exponentialRampToValueAtTime(.0001,t+dur);last.connect(gain).connect(bus);
  const entry={source,group};this.voices.add(entry);source.onended=()=>{this.voices.delete(entry);try{source.disconnect();if(last!==source)last.disconnect();gain.disconnect();}catch{}};source.start(t);source.stop(t+dur+.01);
 }
 beat(t){const track=CAB_TRACKS[this.track],unit=60/track.bpm/4;for(const e of cabBeat(track,this.step)){const d=e.dur*unit,h=cabNoteHz(e.note),a=e.level,b=this.musicBus;
  if(e.voice==='kick')this.voice('sine',125,t,.12,.19*a,b,'music',0,42);
  else if(e.voice==='snare')this.voice('noise',0,t,.11,.13*a,b,'music',850);
  else if(e.voice==='hat'||e.voice==='crash')this.voice('noise',0,t,e.voice==='hat'?.045:.28,.09*a,b,'music',5600);
  else if(e.voice==='bass')this.voice('triangle',h,t,d,.12*a,b,'music',520);
  else if(e.voice==='guitar')this.voice('sawtooth',h,t,d,.065*a,b,'music',1900);
  else this.voice('triangle',h,t,d,.095*a,b,'music',2800);
 }this.step++;this.next+=unit;if(this.step>=CAB_STEPS){this.track=(this.track+1)%CAB_TRACKS.length;this.step=0;}}
 effect(id,t){const b=this.fxBus,v=(type,h,d,a,filter=0,end=0,offset=0)=>this.voice(type,h,t+offset,d,a,b,'fx',filter,end);
  if(id==='crash'){if(t-this.lastCrash<.3)return;this.lastCrash=t;v('noise',0,.22,.21,180);v('triangle',90,.17,.13,400,32);}
  else if(id==='dash'){v('sawtooth',110,.24,.14,1800,680);v('noise',0,.28,.07,1700);}
  else if(id==='drift'||id==='near'){v('noise',0,.16,.09,2200);if(id==='near')v('triangle',740,.08,.08);}
  else if(id==='launch')v('triangle',200,.18,.12,1000,460);
  else if(id==='land')v('triangle',100,.12,.10,500,40);
  else if(id==='fail')v('triangle',300,.25,.12,900,110);
  else if(id==='pickup'){v('triangle',523,.09,.13);v('triangle',659,.11,.11,0,0,.09);}
  else if(id==='delivery'){[523,659,784,1047].forEach((n,i)=>v('triangle',n,.15,.12,0,0,i*.085));}
 }
 update(s,active){const next=cabSnapshot(s);const events=cabAudioEvents(this.prev,next);this.prev=next;if(!this.ctx||this.unavailable)return;const c=this.ctx,t=c.currentTime,run=!!active&&this.enabled&&c.state==='running';
  this.musicBus.gain.setTargetAtTime(run?this.music:0,t,.025);this.fxBus.gain.setTargetAtTime(run?this.effects:0,t,.025);
  if(!run){if(this.playing)this.stopVoices();this.playing=false;this.engineGain.gain.setTargetAtTime(0,t,.03);this.windGain.gain.setTargetAtTime(0,t,.03);return;}
  if(!this.playing){this.next=t+.035;this.playing=true;}
  const speed=Math.abs(s.car.v),slip=Math.abs(Math.atan2(Math.sin(s.car.yaw-s.car.travelYaw),Math.cos(s.car.yaw-s.car.travelYaw)));
  this.engine.frequency.setTargetAtTime(34+speed*3.8+(s.boost>0?30:0),t,.08);this.engineFilter.frequency.setTargetAtTime(140+speed*18,t,.09);this.engineGain.gain.setTargetAtTime(.024+speed*.0015,t,.06);this.windGain.gain.setTargetAtTime(.003+speed*.0008+(slip>.12&&speed>10?.025:0),t,.07);
  if(this.next<t-.1)this.next=t+.035;let i=0;while(this.next<t+.09&&i++<8)this.beat(this.next);
  for(const id of events)this.effect(id,t+.01);
 }
}
