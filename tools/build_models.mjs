import {writeFile,mkdir} from 'node:fs/promises';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {buildCab,TAXI_STYLES} from '../src/vehicles/models.js';
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(a=>{this.result=a;this.onloadend?.();});}readAsDataURL(blob){blob.arrayBuffer().then(a=>{this.result='data:application/octet-stream;base64,'+Buffer.from(a).toString('base64');this.onloadend?.();});}};
await mkdir('assets/models',{recursive:true});const catalog={};
for(const id of Object.keys(TAXI_STYLES)){const cab=buildCab(id);const data=await new GLTFExporter().parseAsync(cab,{binary:true});await writeFile(`assets/models/${id}.glb`,Buffer.from(data));catalog[id]=Buffer.from(data).toString('base64');console.log(id,data.byteLength);}
await writeFile('assets/models/catalog.js','// Generated original GLB data, for offline and portable builds.\nexport const CAB_MODELS='+JSON.stringify(catalog)+';\n');
