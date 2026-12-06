import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

// Cross sections are ordered around the perimeter, looking from the nose.
export function shell(rows) {
 const positions=[],faces=[],uv=[],n=rows[0].length;
 const vertex=(point,u,v)=>{positions.push(...point);uv.push(u,v);};
 rows.forEach((row,j)=>{
  for(let i=0;i<=n;i++)vertex(row[i%n],i/n,j/(rows.length-1));
  if(j===0)return;
  for(let i=0;i<n;i++){const a=(j-1)*(n+1)+i,b=a+n+1;faces.push(a,b+1,a+1,a,b,b+1);}
 });
 for(const j of [0,rows.length-1]){
  const row=rows[j],offset=positions.length/3,center=row.reduce((c,p)=>c.map((v,k)=>v+p[k]/n),[0,0,0]);
  vertex(center,.5,.5);
  for(const [x,y,z] of row)vertex([x,y,z],.5+(x-center[0])*.25,.5+(y-center[1])*.25);
  for(let i=0;i<n;i++){const a=offset+i+1,b=offset+(i+1)%n+1;faces.push(offset,j?b:a,j?a:b);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();return g;
}
export function mesh(parent,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
}
export function tube(parent,material,points,r=.018){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 return mesh(parent,new T.TubeGeometry(curve,Math.max(3,points.length*2),r,6,false),material);
}
export function batch(parent){
 const buckets=new Map();
 for(const child of [...parent.children]){
  if(!child.isMesh || child.name)continue;
  child.updateMatrix();const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();
  g.applyMatrix4(child.matrix);
  if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  if(!buckets.has(child.material))buckets.set(child.material,[]);buckets.get(child.material).push(g);
  parent.remove(child);child.geometry.dispose();
 }
 for(const [m,parts] of buckets){const joined=mergeGeometries(parts),g=mergeVertices(joined);mesh(parent,g,m).name=m.name||'coachwork';joined.dispose();parts.forEach(p=>p.dispose());}
}

// Consolidate unchanging parts of one rigid joint into a single vertex-colour draw.
export function bakeColours(parent,material,retain=null,recursive=false){
 parent.updateWorldMatrix(true,true);
 const inverse=parent.matrixWorld.clone().invert(),parts=[],sources=[];
 const collect=o=>{
  if(!o.isMesh||o.material===retain)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
  if(!g.attributes.color){
   const col=o.material.color,values=new Float32Array(g.attributes.position.count*3);
   for(let i=0;i<values.length;i+=3){values[i]=col.r;values[i+1]=col.g;values[i+2]=col.b;}
   g.setAttribute('color',new T.BufferAttribute(values,3));
  }
  parts.push(g);sources.push(o);
 };
 if(recursive)parent.traverse(collect);else parent.children.forEach(collect);
 if(!parts.length)return;
 const joined=mergeGeometries(parts),out=mergeVertices(joined);
 sources.forEach(o=>{o.removeFromParent();o.geometry.dispose();});joined.dispose();parts.forEach(p=>p.dispose());
 mesh(parent,out,material);
}
