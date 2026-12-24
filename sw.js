const prefix='woojin-english-';
const cacheName=prefix+'world-v17';
const url=p=>new URL(p,self.registration.scope).href;
const assets=['index.html','index_Woojin.html','world.css','acts.js','world.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(url);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(assets.map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const clean=new URL(req.url);
 clean.search='';clean.hash='';
 const key=clean.href===url('./')?assets[0]:clean.href;
 if(!assets.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  try{
   const res=await fetch(req,{cache:'no-cache'});
   if(res.ok && !res.redirected)await cache.put(key,res.clone()).catch(()=>{});
   if(res.ok || res.status<500)return res;
  }catch{}
  return await cache.match(key)||Response.error();
 })());
});
