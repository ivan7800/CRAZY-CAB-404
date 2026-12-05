import * as T from 'three';
export class MaterialLibrary{
 constructor(){this.materials=new Map();this.textures=new Map();this.geometries=new Map();}
 material(color,kind='stone'){
  const key=color+':'+kind;if(this.materials.has(key))return this.materials.get(key);
  const settings={stone:[.82,0],glass:[.19,.45],metal:[.3,.75],leaf:[.88,0],road:[.96,0],wood:[.9,0],water:[.22,.35],light:[.3,.1]}[kind]||[.8,0];
  const m=new T.MeshStandardMaterial({color,roughness:settings[0],metalness:settings[1]});
  if(kind==='light'){m.emissive=new T.Color(color);m.emissiveIntensity=.3;}
  if(kind==='road'||kind==='stone'){m.map=this.grain(kind);m.bumpMap=m.map;m.bumpScale=kind==='road'?.025:.012;}
  this.materials.set(key,m);return m;
 }
 grain(kind){if(this.textures.has(kind))return this.textures.get(kind);const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d'),im=ctx.createImageData(128,128);let seed=1493;for(let i=0;i<im.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;let v=kind==='road'?206+(seed%40):237+(seed%18);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='road'?4:2,kind==='road'?4:2);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;this.textures.set(kind,t);return t;}
 sign(label,bg='#174c5d',fg='#fff0c8'){
  const key='sign:'+label+bg;if(this.materials.has(key))return this.materials.get(key);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.strokeRect(9,9,494,110);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`800 ${Math.min(62,680/label.length)}px sans-serif`;ctx.fillText(label,256,66);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;this.textures.set(key,t);const m=new T.MeshStandardMaterial({map:t,roughness:.7,side:T.DoubleSide});this.materials.set(key,m);return m;
 }
 dispose(){for(const v of this.materials.values())v.dispose();for(const v of this.textures.values())v.dispose();for(const v of this.geometries.values())v.dispose();this.materials.clear();this.textures.clear();}
}
