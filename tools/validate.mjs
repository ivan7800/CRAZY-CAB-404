import {readFile,stat,readdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {CACHE_FILES,distributionDigest} from './distribution.mjs';
const p=JSON.parse(await readFile('package.json')),lock=JSON.parse(await readFile('package-lock.json'));
assert.equal(p.dependencies.three,'0.180.0');assert.equal(lock.packages['node_modules/three'].version,'0.180.0');
const license=await readFile('vendor/THREE-LICENSE.txt','utf8');assert.ok(license.includes('MIT License'));
for(const id of ['mara','nico','lola','kai']){let b=await readFile(`assets/models/${id}.glb`);assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.length,b.readUInt32LE(8));}
for(const name of await readdir('assets/textures'))if(name.endsWith('.png')){const b=await readFile('assets/textures/'+name);assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');}
const code=await readFile('dist/game.js','utf8'),html=await readFile('index.html','utf8'),css=await readFile('style.css','utf8'),meta=JSON.parse(await readFile('dist/build.json'));
assert.equal(meta.hash,await distributionDigest(),'Stale distribution');
const sw=await readFile('sw.js','utf8'),files=JSON.parse(sw.match(/const FILES=(\[[^;]+\]);/)[1]);
assert.deepEqual(files,CACHE_FILES);
for(const f of files){if(f!=='./')await stat(f);}
assert.ok(!html.includes('cdn.'));assert.ok(!code.includes('https://cdn.'));
const standalone=await readFile('CRAZY-CAB-404.html','utf8');assert.ok(standalone.includes(code.slice(0,200)));assert.ok(!standalone.includes('src="dist/game.js"'));assert.ok(!standalone.includes('type="module"'));
const manifest=JSON.parse(await readFile('manifest.webmanifest'));assert.ok(manifest.icons.some(i=>i.sizes==='192x192'));assert.ok(manifest.icons.some(i=>i.sizes==='512x512'));
console.log('PASS: locked Three.js, GLB integrity, license, bundle freshness, local PWA cache files, portable HTML, manifest');
