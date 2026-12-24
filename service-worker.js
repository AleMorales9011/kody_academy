// Kody Academy PWA — v4 (offline-first app shell; update-aware navigations)
const CACHE_NAME='kody-academy-v1.1.6';
const ASSETS=["./skins/kody-stage-1.png","./skins/kody-stage-2.png","./skins/kody-stage-3.png","./skins/kody-stage-4.png","./skins/kody-stage-5.png","./skins/kody-stage-6.png","./skins/kody-stage-7.png","./skins/kody-stage-8.png",'./','./index.html','./version.json','./manifest.webmanifest','./icons/kody-192.png','./icons/kody-512.png','./icons/kody-maskable-512.png','./icons/kody-apple-180.png','./icons/kody-favicon-64.png',];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kody-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const target=new URL(event.request.url);
 if(target.origin!==self.location.origin||!target.pathname.startsWith(new URL('./',self.location.href).pathname))return;
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request).then(response=>{
   if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE_NAME).then(c=>c.put('./index.html',copy)));}
   return response;
  }).catch(()=>caches.match('./index.html')));return;
 }
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(resp=>{
  if(resp.ok){const copy=resp.clone();event.waitUntil(caches.open(CACHE_NAME).then(c=>c.put(event.request,copy)));}
  return resp;
 })));
});
