const CACHE='musiclab-shell-0.4.0';
const FILES=['./','./index.html','./styles.css','./app.js','./metronome.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('musiclab-shell-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE_UPDATE')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.endsWith('/version.json'))return;
 const allowed=FILES.map(path=>new URL(path,self.registration.scope).pathname);
 if(!allowed.includes(url.pathname)&&e.request.mode!=='navigate')return;
 e.respondWith(caches.open(CACHE).then(async cache=>{const cached=await cache.match(e.request,{ignoreSearch:true});if(cached)return cached;try{return await fetch(e.request)}catch{return e.request.mode==='navigate'?(await cache.match('./index.html'))||Response.error():Response.error()}}));
});
