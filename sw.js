const cacheName='one-math-ten-1'
const home=self.registration.scope
const assets=['','manifest.webmanifest','icon-192.png','icon-512.png','bank-algebra.js','bank-calculus.js','bank-stats.js'].map(file=>home+file)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url)
 const base=url.origin+url.pathname
 const key=base===home+'index.html'?home:base
 if(!assets.includes(key))return
 e.respondWith((async()=>{
   const cache=await caches.open(cacheName)
   try{
     const res=await fetch(e.request,key===home||base.endsWith('.js')?{cache:'no-cache'}:{})
     if(!res.ok) return (await cache.match(key)) || res
     if(res.type==='basic'&&!res.redirected){
       try{await cache.put(key,res.clone())}catch{}
     }
     return res
   }catch(err){
     const saved=await cache.match(key)
     if(saved)return saved
     throw err
   }
 })())
})
