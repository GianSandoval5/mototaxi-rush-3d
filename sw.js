const VERSION='1.0.0-rc.1';
const SCOPE=self.registration.scope;
const PREFIX='mototaxi-rush-shell-'+SCOPE+'-';
const CACHE=PREFIX+VERSION;
const PATHS=[
  "index.html",
  "privacy.html",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "src/style.css",
  "src/action-state.mjs",
  "src/audio.mjs",
  "src/circuits.mjs",
  "src/cloud-records.mjs",
  "src/cloud.mjs",
  "src/course.mjs",
  "src/firebase-config.mjs",
  "src/garage-catalog.mjs",
  "src/garage.mjs",
  "src/hud-logic.mjs",
  "src/input.mjs",
  "src/main.mjs",
  "src/multiplayer-logic.mjs",
  "src/multiplayer.mjs",
  "src/passengers.mjs",
  "src/progress-logic.mjs",
  "src/progress.mjs",
  "src/race-features.mjs",
  "src/race-hud.mjs",
  "src/race.mjs",
  "src/renderer-select.mjs",
  "src/renderer.mjs",
  "src/three-renderer.mjs",
  "src/visual-motion.mjs",
  "src/world.mjs",
  "src/pwa.mjs",
  "src/graphics-quality.mjs",
  "src/replay.mjs"
];
const THREE='https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
function appAsset(url,scope,paths){
 if(!url.startsWith(scope))return null;
 const rel=url.slice(scope.length).split(/[?#]/,1)[0];
 if(rel===''||rel==='index.html')return scope+'index.html';
 return paths.includes(rel)?scope+rel:null;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{await cache.addAll(PATHS.map(p=>new Request(SCOPE+p,{cache:'reload'})));}catch(e){await caches.delete(CACHE);throw e;}
 try{const response=await fetch(THREE,{mode:'cors',cache:'reload'});if(response.ok)await cache.put(THREE,response);}catch{}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data?.type==='APPLY_UPDATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const asset=appAsset(req.url,SCOPE,PATHS);
 if(asset){event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(asset);return cached||fetch(req);})());return;}
 if(req.url===THREE){event.respondWith((async()=>{const cache=await caches.open(CACHE),cached=await cache.match(THREE);if(cached)return cached;const response=await fetch(req);if(response.ok)await cache.put(THREE,response.clone());return response;})());}
 // Do not cache Firebase SDK, authentication, Firestore or arbitrary requests.
});
