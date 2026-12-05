// Versioned app-only cache. No cross-origin or arbitrary request caching.
const CACHE='crazy-cab-404-v1.0.0-rc.1',PREFIX='crazy-cab-404-';
const FILES=['./','./index.html','./style.css','./CRAZY-CAB-404.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./src/performance.js','./src/legends.js','./src/music.js','./src/audio.js','./src/stunts.js','./src/customers.js','./src/traffic.js','./src/model.js','./src/gl.js','./src/world.js','./src/fallback.js','./src/main.js'];
const allowed=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);u.search='';u.hash='';if(r.method!=='GET'||!allowed.has(u.href))return;event.respondWith(caches.open(CACHE).then(async c=>{const saved=await c.match(u.href);if(saved)return saved;return fetch(r);}));});
