const prefix = 'murtime-' + self.registration.scope + '-';
const version = prefix + '54';
const resources = ['./', './index.html', './app.js', './ambience.js', './planner-model.js', './google-tasks.js', './planner.js', './planner.css', './navigation.css', './room.js', './room.css', './firebase-config.js', './cloud.js', './live-pair.js','./together.js', './friends.js', './truffle.js', './style.css', './shop.css', './language.js', './catalog.js', './app.webmanifest',
  './purr.wav', './meow.wav', './sneeze.wav', './icon-180.png', './icon-192.png', './icon-512.png'];
const urls = new Set(resources.map(path=>new URL(path,self.registration.scope).href));

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  const url=new URL(req.url);
  url.search='';
  if(req.method!=='GET'||!urls.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    try{
      const response=await fetch(req);
      if(response.ok){
        try{await cache.put(url.href,response.clone())}catch(e){}
        return response;
      }
      return await cache.match(url.href)||response;
    }catch(e){
      const stored=await cache.match(url.href);
      if(stored)return stored;
      throw e;
    }
  })());
});
