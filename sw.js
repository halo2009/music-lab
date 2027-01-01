const RELEASE='0.30.0',CACHE='musiclab-shell-'+RELEASE;
const FILES=['./','./index.html','./styles.css','./app.js','./breath-check.js','./hiss-analysis.js','./hiss-microphone.js','./hiss-practice.js','./hiss-worklet.js','./practice-session.js','./vocal-science.js','./vocal-training.js','./vocal-practice.js','./fretboard-controls.js','./fretboard.js','./chord-library.js','./metronome.js','./manifest.webmanifest','./icon.svg'];
async function installShell(){
 const responses=await Promise.all(FILES.map(async path=>{
  const url=new URL(path,self.registration.scope);url.searchParams.set('release',RELEASE);
  const response=await fetch(new Request(url,{cache:'no-store'}));
  if(!response.ok)throw Error('Missing shell asset');
  if(path==='./app.js'&&!(await response.clone().text()).includes("VERSION='"+RELEASE+"'"))throw Error('Application version mismatch');
  if((path==='./'||path==='./index.html')&&!(await response.clone().text()).includes('PREVIEW '+RELEASE))throw Error('Page version mismatch');
  return [new URL(path,self.registration.scope).href,response];
 }));
 const cache=await caches.open(CACHE);
 await Promise.all(responses.map(([url,response])=>cache.put(url,response)));
}
self.addEventListener('install',e=>e.waitUntil(installShell()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('musiclab-shell-')&&k!==CACHE).map(k=>caches.delete(k)));
})()));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE_UPDATE')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.endsWith('/version.json'))return;
 const allowed=FILES.map(path=>new URL(path,self.registration.scope).pathname);
 if(!allowed.includes(url.pathname)&&e.request.mode!=='navigate')return;
 e.respondWith(caches.open(CACHE).then(async cache=>{
  const cached=await cache.match(e.request,{ignoreSearch:true});if(cached)return cached;
  try{return await fetch(e.request)}catch{return e.request.mode==='navigate'?(await cache.match('./index.html'))||Response.error():Response.error()}
 }));
});


