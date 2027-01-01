// Jeu disponible hors ligne après une première partie.
const C='officiel-1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('officiel-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const asset=u.pathname.includes('/d/');
  e.respondWith(caches.open(C).then(async c=>{const h=await c.match(e.request);if(asset&&h)return h;try{const r=await fetch(e.request);if(r.ok&&r.status===200)c.put(e.request,r.clone());return r}catch(x){if(h)return h;throw x}}))});
