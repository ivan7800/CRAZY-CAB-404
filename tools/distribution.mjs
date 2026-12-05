import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
export const CACHE_FILES=['./','./index.html','./style.css','./dist/game.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./vendor/THREE-LICENSE.txt','./THIRD_PARTY_ASSETS.md'];
export async function distributionDigest(){const hash=createHash('sha256');for(const file of CACHE_FILES.filter(file=>file!=='./'))hash.update(file).update(await readFile(file));return hash.digest('hex').slice(0,16);}
