const cacheName='family-report-v1'
const assets=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(p=>new URL(p,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!assets.includes(e.request.url))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const res=await fetch(e.request,{cache:'no-cache'})
   if(res.ok)await cache.put(e.request,res.clone()).catch(()=>{})
   return res
  }catch{return await cache.match(e.request)||Response.error()}
 })())
})
