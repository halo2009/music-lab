// Browser-only synthetic fixtures. No user data or device volume changes.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const fixture={schemaVersion:1,tasks:[{id:'old-task',title:'Keep task',detail:'memo',category:'guitar'}],notes:[],checks:{'2026-12-24':['old-task']},bpm:96,pattern:'1324',bestBpm:110,lastPage:'home',theme:'dark',metroSound:{enabled:true,volume:25},guitarBests:{'1324:1':110}};
const mime={'.js':'application/javascript','.css':'text/css','.json':'application/json','.html':'text/html','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://local'),p=path.resolve(process.cwd(),'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!p.startsWith(process.cwd()+path.sep))throw Error();res.setHeader('Content-Type',mime[path.extname(p)]||'text/plain');res.end(await fs.readFile(p))}catch{res.statusCode=404;res.end('Not found')}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,colorScheme:'dark'});await context.addInitScript(x=>{if(!localStorage.getItem('musiclab.data'))localStorage.setItem('musiclab.data',JSON.stringify(x))},fixture);const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/#guitar');await page.evaluate(()=>navigator.serviceWorker.ready);
assert.equal(await page.locator('#guitar-pattern-form').count(),0);const options=await page.evaluate(()=>wheelOptions('guitar-pattern').map(x=>x[0]));assert.equal(options.length,24);assert.equal(options[6],'2134');assert.equal(options[12],'3124');assert.equal(options[18],'4123');
await page.getByRole('button',{name:'소리·표시 설정',exact:true}).click();
assert.equal(await page.locator('#metro-voice option').count(),10);assert.equal(await page.locator('#metro-display').inputValue(),'dots');
await page.locator('[data-fret-wheel="metro-bpm"]').press('Home');for(let i=30;i<100;i++)await page.locator('[data-fret-wheel="metro-bpm"]').press('ArrowUp');
assert.match(await page.locator('#metro-click-length').innerText(),/150ms/);
for(const display of ['audio','pendulum','dots']){
 await page.locator('#metro-display').selectOption(display);
 assert.equal(await page.locator('#metro-beat-lights').isVisible(),display==='dots');assert.equal(await page.locator('#metro-pendulum').isVisible(),display==='pendulum');
 await page.locator('#metro-start').click();await page.getByRole('button',{name:'정지',exact:true}).waitFor();
 await page.waitForTimeout(180);if(display==='pendulum'){const a=await page.locator('#metro-pendulum-arm').getAttribute('style');await page.waitForTimeout(160);assert.notEqual(await page.locator('#metro-pendulum-arm').getAttribute('style'),a,'pendulum moves against audio clock')}
 if(display==='dots')assert.ok(await page.locator('.beat-light.lit').count()>0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
 await fs.mkdir('tests/artifacts',{recursive:true});await page.screenshot({path:'tests/artifacts/metro-'+display+'.png',fullPage:true});
 await page.locator('#metro-start').click();
}

await page.locator('#metro-accent-clear').click();
for(let i=1;i<=4;i++)assert.equal(await page.getByRole('button',{name:i+'박 강세',exact:true}).getAttribute('aria-pressed'),'false');
await page.getByRole('button',{name:'2박 강세',exact:true}).click();await page.getByRole('button',{name:'4박 강세',exact:true}).click();
assert.match(await page.locator('#metro-accent-summary').innerText(),/2·4박/);
await page.locator('#metro-start').click();await page.locator('#metro-start[aria-pressed="true"]').waitFor();
await page.getByRole('button',{name:'1박 강세',exact:true}).click();assert.equal(await page.locator('#metro-start').getAttribute('aria-pressed'),'false');
await page.getByRole('button',{name:'1박 강세',exact:true}).click();
await page.locator('[data-fret-wheel="metro-beats"]').press('Home');
assert.equal(await page.locator('[data-metro-accent]').count(),2);
await page.locator('[data-fret-wheel="metro-beats"]').press('End');
assert.equal(await page.getByRole('button',{name:'4박 강세',exact:true}).getAttribute('aria-pressed'),'true','hidden beat accent retained');
await page.locator('#metro-voice').selectOption('wood');await page.locator('#metro-display').selectOption('pendulum');await page.reload();await page.locator('#metro-toggle').click();assert.equal(await page.locator('#metro-voice').inputValue(),'wood');assert.equal(await page.locator('#metro-display').inputValue(),'pendulum');
assert.equal(await page.getByRole('button',{name:'2박 강세',exact:true}).getAttribute('aria-pressed'),'true');assert.equal(await page.getByRole('button',{name:'4박 강세',exact:true}).getAttribute('aria-pressed'),'true');
const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('musiclab.data')));for(const k of ['tasks','notes','checks','bpm','pattern','bestBpm','guitarBests'])assert.deepEqual(stored[k],fixture[k]);
await page.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='musiclab.data')throw Error('test quota');return window.originalSet.call(this,k,v)}});
await page.getByRole('button',{name:'3박 강세',exact:true}).click();assert.equal(await page.getByRole('button',{name:'3박 강세',exact:true}).getAttribute('aria-pressed'),'false');assert.match(await page.locator('#metro-status').innerText(),/강세 저장 실패/);
await page.locator('#metro-voice').selectOption('bell');assert.equal(await page.locator('#metro-voice').inputValue(),'wood');assert.match(await page.locator('#metro-status').innerText(),/저장 실패/);await page.evaluate(()=>{Storage.prototype.setItem=window.originalSet});
const waveforms=await page.evaluate(async()=>{const out=[];for(const bpm of [30,60,100,240])for(const [id,v]of Object.entries(MetroVoices)){const rate=44100,duration=15/bpm,ctx=new OfflineAudioContext(1,Math.ceil((duration+.1)*rate),rate),e=new MetroAudio(()=>ctx,()=>{});e.context=ctx;e.settings={bpm,beats:4,subdivision:1};e.voice=v;e.master=ctx.createGain();e.master.gain.value=.25*.22;e.master.connect(ctx.destination);e.hit(.04,{beat:0,sub:0});const data=(await ctx.startRendering()).getChannelData(0);let peak=0,energy=0,tail=0;for(let i=0;i<data.length;i++){peak=Math.max(peak,Math.abs(data[i]));energy+=data[i]*data[i];if(i/rate>.04+duration+.001)tail=Math.max(tail,Math.abs(data[i]))}out.push({id,bpm,peak,energy,tail})}return out});
assert.equal(waveforms.length,40);for(const w of waveforms){assert.ok(w.peak>.005&&w.peak<=.05501,w.id+' has bounded non-silent output');assert.ok(w.energy>0);assert.ok(w.tail<1e-7,'no sound beyond sixteenth duration')}
console.log('METRO_WAVEFORMS '+JSON.stringify(waveforms));
await page.setViewportSize({width:360,height:780});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);await page.screenshot({path:'tests/artifacts/metro-360.png',fullPage:true});
await context.setOffline(true);await page.reload();await page.locator('#metro-toggle').click();assert.equal(await page.locator('#metro-voice option').count(),10);await context.setOffline(false);
assert.deepEqual(errors,[]);await context.close();console.log('Metronome Chromium passed: per-beat accents/all-off, 2/4 meter retention, accent save failure/reload, 3 displays, real audio playback, pendulum animation, 10 voices rendered at 4 tempos, 100 BPM 150ms UI, persistence/failure rollback, legacy records, 24 patterns, 390/360px dark layout and offline reload.');
}finally{await browser.close()}})().then(()=>server.close()).catch(e=>{console.error(e);server.close();process.exitCode=1});
