/* Keeps the app working without internet. Online, it always fetches the newest version first. */
const CACHE='keyboard-v2', FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('keyboard-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,k)))}
    return r;
  }).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'?await caches.match('./'):null)||Response.error()));
});
