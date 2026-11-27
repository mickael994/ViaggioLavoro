const C='turni-1.02';

const F=[
  './',
  './index.html',
  './manifest.json',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(C)
      .then(cache=>cache.addAll(F))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==C).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;

  event.respondWith(
    fetch(req)
      .then(response=>{
        if(response&&response.status===200&&response.type==='basic'){
          const copy=response.clone();
          event.waitUntil(caches.open(C).then(cache=>cache.put(req,copy)));
        }
        return response;
      })
      .catch(async()=>{
        const cached=await caches.match(req);
        if(cached)return cached;
        if(req.mode==='navigate'){
          return (await caches.match('./index.html'))||(await caches.match('./'));
        }
        return new Response('',{status:504,statusText:'Offline'});
      })
  );
});
