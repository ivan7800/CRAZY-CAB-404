import test from 'node:test';import assert from 'node:assert/strict';
import {CAB_TRACKS,CAB_STEPS,cabNoteHz,cabBeat,normalizeCabVolume,cabSnapshot,cabAudioEvents} from '../src/music.js';
import {CabAudio} from '../src/audio.js';
import {create,step,target,STOPS} from '../src/model.js';
test('four original arrangements have distinct titles, tempi and 512 steps',()=>{assert.equal(CAB_TRACKS.length,4);assert.equal(new Set(CAB_TRACKS.map(t=>t.title)).size,4);assert.equal(new Set(CAB_TRACKS.map(t=>t.bpm)).size,4);assert.equal(CAB_STEPS,512);});
test('all note events are deterministic, bounded and finite',()=>{for(const t of CAB_TRACKS)for(let i=0;i<CAB_STEPS;i++){let e=cabBeat(t,i);assert.ok(e.length<=8);assert.ok(e.every(n=>n.note>=0&&n.note<=127&&n.dur>0&&n.level>0&&n.level<=1&&Number.isFinite(cabNoteHz(n.note))));assert.equal(JSON.stringify(e),JSON.stringify(cabBeat(t,i+CAB_STEPS)));}});
test('arrangements change across chorus and bridge',()=>{for(const t of CAB_TRACKS){assert.ok(JSON.stringify(cabBeat(t,0))!==JSON.stringify(cabBeat(t,128)));assert.ok(JSON.stringify(cabBeat(t,128))!==JSON.stringify(cabBeat(t,256)));}});
test('volume normalization clamps bad settings',()=>{assert.equal(normalizeCabVolume(-1,.25),0);assert.equal(normalizeCabVolume(4,.25),1);assert.equal(normalizeCabVolume('bad',.45),.45);assert.equal(normalizeCabVolume('.35',0),.35);});
test('audio detects pickup and delivery once without mutating state',()=>{let s=create('free'),a=cabSnapshot(s);s.traffic=[];Object.assign(s.car,target(s),{v:0});step(s,{},.05);let b=cabSnapshot(s);assert.equal(cabAudioEvents(a,b).join(','),'pickup');assert.equal(cabAudioEvents(b,b).length,0);Object.assign(s.car,STOPS[s.job.to],{v:0});step(s,{},.05);assert.equal(cabAudioEvents(b,cabSnapshot(s)).join(','),'delivery');});
test('airborne transitions and impacts produce distinct audio events',()=>{let s=create(),a=cabSnapshot(s);s.car.airborne=true;let b=cabSnapshot(s);assert.equal(cabAudioEvents(a,b).join(','),'launch');s.car.airborne=false;s.stunts.jumps++;assert.equal(cabAudioEvents(b,cabSnapshot(s)).join(','),'land');s.audioImpacts++;assert.equal(cabAudioEvents(a,cabSnapshot(s)).join(','),'crash');});
test('radio selection wraps and reset avoids replaying events',()=>{let a=new CabAudio(),s=create();a.select(4);assert.equal(a.track,0);a.select(-1);assert.equal(a.track,3);a.reset(s);a.update(s,true);assert.equal(a.prev.rides,0);assert.equal(a.ctx,null);});
test('scheduler advances station after the final step and caps note voices',()=>{let a=new CabAudio();a.step=CAB_STEPS-1;a.next=0;a.voice=()=>{};a.beat(0);assert.equal(a.track,1);assert.equal(a.step,0);a.ctx={};a.voices=new Set(Array.from({length:96},(_,i)=>i));a.voice=CabAudio.prototype.voice;a.voice('triangle',440,0,.1,.1,{});assert.equal(a.voices.size,96);});

test('malformed station settings safely select first track',()=>{let a=new CabAudio();a.select(Infinity);assert.equal(a.track,0);a.select(NaN);assert.equal(a.track,0);});
test('simulated Web Audio graph stops voices on pause and mute, resumes and changes tracks',()=>{
 const param=()=>({value:0,setValueAtTime(v){this.value=v;},setTargetAtTime(v){this.value=v;},exponentialRampToValueAtTime(v){this.value=v;}});
 const node=()=>({gain:param(),frequency:param(),threshold:param(),ratio:param(),connect(n){return n;},disconnect(){},start(){this.started=true;},stop(){this.stopped=true;}});
 const a=new CabAudio();a.ctx={currentTime:1,state:'running',createOscillator:node,createBufferSource:node,createGain:node,createBiquadFilter:node};a.musicBus=node();a.fxBus=node();a.engine=node();a.engineFilter=node();a.engineGain=node();a.windGain=node();a.noise={};
 const s=create('free');a.reset(s);a.update(s,true);assert.ok(a.playing);assert.ok(a.voices.size>0);assert.equal(a.musicBus.gain.value,.25);assert.equal(a.fxBus.gain.value,.45);
 const voices=[...a.voices],stepBefore=a.step;a.update(s,false);assert.equal(a.playing,false);assert.equal(a.voices.size,0);assert.ok(voices.every(v=>v.source.stopped));assert.equal(a.musicBus.gain.value,0);assert.equal(a.fxBus.gain.value,0);
 a.ctx.currentTime=2;a.update(s,true);assert.ok(a.playing);assert.ok(a.step>stepBefore);a.ctx.currentTime=2.1;a.update(s,true);assert.ok(a.voices.size>0);a.select(1);assert.equal(a.voices.size,0);assert.equal(a.step,0);assert.equal(a.track,1);
 a.setLevels(.7,.1);a.ctx.currentTime=3;a.update(s,true);assert.equal(a.musicBus.gain.value,.7);assert.equal(a.fxBus.gain.value,.1);a.enabled=false;a.update(s,true);assert.equal(a.voices.size,0);assert.equal(a.engineGain.gain.value,0);
});
