// Generated from the distribution. No CDN; no arbitrary request caching.
const CACHE='crazy-cab-404-remastered-392c4fb579dba073',PREFIX='crazy-cab-404-';
const FILES=["./","./index.html","./style.css","./dist/game.js","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png","./vendor/THREE-LICENSE.txt","./THIRD_PARTY_ASSETS.md"];
const allowed=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);u.search='';u.hash='';if(r.method!=='GET'||!allowed.has(u.href))return;event.respondWith(caches.open(CACHE).then(async c=>{const saved=await c.match(u.href);if(saved)return saved;return fetch(r);}));});
