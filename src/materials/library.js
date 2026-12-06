import * as T from 'three';
import {paintShopfronts} from './shopfronts.js';
export class MaterialLibrary{
 constructor(){this.materials=new Map();this.textures=new Map();this.geometries=new Map();this.signCount=0;}
 material(color,kind='stone'){
  const key=color+':'+kind;if(this.materials.has(key))return this.materials.get(key);
  const settings={stone:[.82,0],glass:[.19,.45],metal:[.3,.75],leaf:[.88,0],road:[.96,0],wood:[.9,0],water:[.22,.35],light:[.3,.1]}[kind]||[.8,0];
  const m=new T.MeshStandardMaterial({color,roughness:settings[0],metalness:settings[1]});
  m.userData.surface=kind;
  if(kind==='leaf')m.side=T.DoubleSide;
  if(kind==='light'){m.emissive=new T.Color(color);m.emissiveIntensity=.3;}
  if(['road','stone','wood','brick'].includes(kind)){m.map=this.grain(kind);const maps=this.surfaceMaps(kind);m.normalMap=maps.normal;m.normalScale.setScalar(kind==='road'?.28:.15);m.roughnessMap=maps.roughness;m.aoMap=maps.ao;m.aoMapIntensity=.25;}
  this.materials.set(key,m);return m;
 }
 shopfront(row){
  const key='shopfront-'+row;if(this.materials.has(key))return this.materials.get(key);
  if(!this.textures.has('shopfront-atlas'))this.textures.set('shopfront-atlas',paintShopfronts());
  const map=this.textures.get('shopfront-atlas').clone();map.repeat.set(1/3,.5);map.offset.set(row%3/3,row<3?.5:0);map.needsUpdate=true;
  const material=new T.MeshStandardMaterial({map,roughness:.48,metalness:.04});material.userData.surface='glass';
  this.textures.set(key,map);this.materials.set(key,material);return material;
 }
 grain(kind){if(this.textures.has(kind))return this.textures.get(kind);const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d'),im=ctx.createImageData(128,128);let seed=1493;for(let i=0;i<im.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const index=i/4,x=index%128,y=Math.floor(index/128);let v=kind==='road'?206+(seed%40):kind==='wood'?204+Math.sin(x*.31+Math.sin(y*.08)*1.3)*18+(seed%9):kind==='brick'?((y%24<2||(x+(Math.floor(y/24)%2)*16)%32<2)?244:189+(seed%18)):237+(seed%18);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='road'?4:kind==='brick'?6:2,kind==='road'?4:kind==='brick'?6:2);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;this.textures.set(kind,t);return t;}
 surfaceMaps(kind){
  if(this.textures.has(kind+'-normal'))return Object.fromEntries(['normal','roughness','ao'].map(key=>[key,this.textures.get(kind+'-'+key)]));
  const source=this.grain(kind),a=source.image.getContext('2d').getImageData(0,0,128,128).data,result={};
  const height=(x,y)=>a[(((y+128)%128)*128+(x+128)%128)*4]/255;
  for(const name of ['normal','roughness','ao']){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(128,128);
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){let i=(y*128+x)*4,v=height(x,y);if(name==='normal'){const n=new T.Vector3((height(x-1,y)-height(x+1,y))*2,(height(x,y-1)-height(x,y+1))*2,1).normalize();pixels.data[i]=(n.x*.5+.5)*255;pixels.data[i+1]=(n.y*.5+.5)*255;pixels.data[i+2]=(n.z*.5+.5)*255;}else{const value=name==='roughness'?211+v*38:228+v*27;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value;}pixels.data[i+3]=255;}
   ctx.putImageData(pixels,0,0);const texture=new T.CanvasTexture(canvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.copy(source.repeat);texture.anisotropy=4;this.textures.set(kind+'-'+name,texture);result[name]=texture;
  }
  return result;
 }
 sign(label,bg='#174c5d',fg='#fff0c8'){
  const key='sign:'+label+bg;if(this.materials.has(key))return this.materials.get(key);
  if(!this.signAtlas){const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=512;this.signAtlas=new T.CanvasTexture(canvas);this.signAtlas.colorSpace=T.SRGBColorSpace;this.textures.set('sign-atlas',this.signAtlas);}
  const index=this.signCount++,atlas=index<16,canvas=atlas?this.signAtlas.image:document.createElement('canvas');if(!atlas){canvas.width=512;canvas.height=128;}
  const col=atlas?index%4:0,row=atlas?Math.floor(index/4):0,ctx=canvas.getContext('2d');ctx.save();ctx.translate(col*512,row*128);ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.strokeRect(9,9,494,110);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`800 ${Math.min(62,680/label.length)}px sans-serif`;ctx.fillText(label,256,66);ctx.restore();
  const t=atlas?this.signAtlas.clone():new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;if(atlas){t.repeat.set(.25,.25);t.offset.set(col*.25,1-(row+1)*.25);this.signAtlas.needsUpdate=true;}t.needsUpdate=true;this.textures.set(key,t);const m=new T.MeshStandardMaterial({map:t,roughness:.7,side:T.DoubleSide});this.materials.set(key,m);return m;
 }
 dispose(){for(const v of this.materials.values())v.dispose();for(const v of this.textures.values())v.dispose();for(const v of this.geometries.values())v.dispose();this.materials.clear();this.textures.clear();}
}
