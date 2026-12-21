"use strict";
const cacheName="ingredicheck-label-v4-20261218b";
const shell=["./","index.html","style.css","guide.css","seed.js","evidence.js","sources.js","registers.js","foods.js","ingredients.js","app.js","scan.js","assets/mark.svg","assets/citrus.webp","manifest.webmanifest","assets/icon-192.png","assets/icon-512.png"];
const models=["ocr/tesseract.min.js","ocr/worker.min.js","ocr/tesseract-core-lstm.js","ocr/tesseract-core-lstm.wasm","ocr/eng.traineddata.gz"];
const known=new Set(shell.concat(models).map(item=>new URL(item,self.registration.scope).href));
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const store=await caches.open(cacheName);
  await store.addAll(shell);
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith("ingredicheck-label-")&&name!==cacheName)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET"||!known.has(req.url))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const res=await fetch(req);
      if(res.ok&&!res.redirected&&(req.mode==="navigate"||!res.headers.get("content-type")?.includes("text/html")))await cache.put(req,res.clone()).catch(()=>{});
      return res;
    }catch(e){const cached=await cache.match(req);if(cached)return cached;throw e}
  })());
});
