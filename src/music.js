// Original instrumental arrangements for Palm Bay FM. MIDI pitches, not sampled songs.
// Each song has 4 sections of 8 bars; sixteenth-note rhythm grid.
export const CAB_TRACKS=[
 {title:'Redline Avenue',genre:'Punk rock',bpm:176,roots:[40,43,45,38],bridge:[45,48,43,38],riff:[0,0,7,0,3,7,10,7],rhythm:[0,2,4,6,8,10,12,14],lead:[12,15,19,17,15,12,10,7]},
 {title:'Concrete & Sunshine',genre:'Skate punk',bpm:192,roots:[45,41,48,43],bridge:[38,41,45,43],riff:[0,7,0,12,7,5,3,7],rhythm:[0,1,3,4,6,8,9,11,12,14],lead:[19,17,15,12,15,19,22,17]},
 {title:'Pacific Switchback',genre:'Surf rock',bpm:152,roots:[40,45,43,47],bridge:[43,38,45,40],riff:[0,3,7,10,7,3,2,0],rhythm:[0,3,6,8,11,14],lead:[12,14,15,19,17,15,14,12]},
 {title:'Last Fare at Sunset',genre:'Melodic punk',bpm:164,roots:[43,38,40,36],bridge:[45,40,36,38],riff:[0,7,12,7,0,5,7,10],rhythm:[0,2,3,6,8,10,11,14],lead:[12,16,19,21,19,16,14,12]}
];
export const CAB_STEPS=512;
export function cabNoteHz(n){return 440*Math.pow(2,(n-69)/12);}
export function cabBeat(track,step){
 const q=((step%CAB_STEPS)+CAB_STEPS)%CAB_STEPS,bar=Math.floor(q/16),beat=q%16,section=Math.floor(bar/8),root=(section===2?track.bridge:track.roots)[bar%4],out=[];
 const push=(voice,note,dur,level)=>out.push({voice,note,dur,level});
 if(beat%4===0||beat===10&&section!==2)push('kick',36,.65,.78);
 if(beat===4||beat===12||beat===15&&bar%8===7)push('snare',38,.8,.63);
 if(beat%2===0)push('hat',42,.42,beat%4===0?.34:.24);
 if(beat===0&&bar%8===0)push('crash',49,3,.35);
 if(beat%2===0)push('bass',root-12+(section===2?track.riff[(beat/2)%8]:beat===14?7:0),1.75,.72);
 if(track.rhythm.includes(beat)){push('guitar',root,section===2?2.4:1.55,section===0?.54:.68);push('guitar',root+7,1.55,.47);}
 if(section===1||section===3){if(beat%2===0)push('lead',root+track.lead[(beat/2)%8],1.7,.50);}
 else if(section===2&&beat%2===0)push('lead',root+12+track.riff[(beat/2)%8],1.5,.43);
 return out;
}
export function normalizeCabVolume(value,fallback){const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback;}
export function cabSnapshot(s){return {dashes:s.stunts.dashes,drifts:s.stunts.drifts,jumps:s.stunts.jumps,near:s.stunts.near,airborne:s.car.airborne,rides:s.rides,failed:s.stats.failed,job:!!s.job,impacts:s.audioImpacts||0};}
export function cabAudioEvents(prev,next){if(!prev)return [];let out=[];if(next.dashes>prev.dashes)out.push('dash');if(next.drifts>prev.drifts)out.push('drift');if(next.near>prev.near)out.push('near');if(next.airborne&&!prev.airborne)out.push('launch');if(!next.airborne&&prev.airborne)out.push(next.jumps>prev.jumps?'land':'crash');if(next.impacts>prev.impacts&&!out.includes('crash'))out.push('crash');if(next.rides>prev.rides)out.push('delivery');else if(next.failed>prev.failed)out.push('fail');else if(next.job&&!prev.job)out.push('pickup');return out;}
