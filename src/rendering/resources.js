import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {CAB_MODELS} from '../../assets/models/catalog.js';

export class Resources{
 constructor(){this.models=new Map();this.pending=new Map();this.loader=new GLTFLoader();this.disposed=false;}
 load(id){
  if(this.disposed)return Promise.reject(Error('Resource manager disposed'));
  if(this.models.has(id))return Promise.resolve(this.models.get(id).clone(true));
  if(!this.pending.has(id))this.pending.set(id,(async()=>{const bytes=Uint8Array.from(atob(CAB_MODELS[id]),c=>c.charCodeAt(0));const gltf=await this.loader.parseAsync(bytes.buffer,'');if(this.disposed){disposeTree(gltf.scene);throw Error('Resource manager disposed');}gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});this.models.set(id,gltf.scene);return gltf.scene;})());
  return this.pending.get(id).then(model=>model.clone(true));
 }
 dispose(){this.disposed=true;for(const m of this.models.values())disposeTree(m);this.models.clear();this.pending.clear();}
}
export function disposeTree(root){const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of [o.material].flat().filter(Boolean)){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
