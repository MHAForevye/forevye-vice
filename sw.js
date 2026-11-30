// Çevrimdışı önbellek: önce önbellek, arkadan güncelle
const V='forevye-vice-v1.9.0',FILES=['./','index.html','style.css','manifest.webmanifest','icon.svg','js/config.js','js/sprites.js','js/world.js','js/touch.js','js/game.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
e.respondWith(caches.match(e.request).then(r=>{const n=fetch(e.request).then(res=>{if(res&&res.ok&&new URL(e.request.url).origin==location.origin){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp))}return res}).catch(()=>r);return r||n}))});
