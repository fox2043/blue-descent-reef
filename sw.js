'use strict';
// Generated URLs are relative to the game's GitHub Pages project, never the host root.
const scope = self.registration.scope;
const prefix = 'blue-descent-reef:' + new URL(scope).pathname + ':';
const cacheName = prefix + '54a1ead92826467b';
const game = new URL('index.html',scope).href;
const resources = ['app-180.png','app-192.png','app-512.png','manifest.webmanifest'].map(f=>new URL(f,scope).href);

self.addEventListener('install', e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  const response=await fetch(game+'?build=54a1ead92826467b',{cache:'reload'});
  if(!response.ok)throw Error('Game download failed');
  const bytes=await response.clone().arrayBuffer();
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  const hex=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
  if(hex!=='e1a1533a4a69886ccea20e26177d6a3b97551aa4a078905bf552ae4045534f69')throw Error('Game version mismatch');
  await cache.addAll(resources);
  await cache.put(game,response);
  await self.skipWaiting();
})()));

self.addEventListener('activate', e=>e.waitUntil((async()=>{
  for (const key of await caches.keys()) {
    if(key.startsWith(prefix) && key!==cacheName)await caches.delete(key);
  }
  await self.clients.claim();
})()));

self.addEventListener('fetch', e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  url.hash=url.search='';
  let key=url.href;
  if(key===scope)key=game;
  if(key!==game && !resources.includes(key))return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const saved=await cache.match(key);
    if(saved)return saved;
    const response=await fetch(e.request);
    if(response.ok && response.type==='basic'){
      try{await cache.put(key,response.clone())}catch{}
    }
    return response;
  })());
});
