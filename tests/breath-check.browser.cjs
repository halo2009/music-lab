// Isolated browser tests against the local application with synthetic test data only.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const fixture={schemaVersion:1,tasks:[{id:'preserve-task',title:'Existing guitar task',detail:'memo',category:'guitar',favorite:true}],notes:[{id:'preserve-note',song:'Existing note',date:'2026-12-24',text:'memo'}],checks:{'2026-12-24':['preserve-task']},bpm:96,pattern:'1234',bestBpm:100,lastPage:'home',theme:'dark',practiceSets:[{v:1,id:'preserve-set',name:'Existing set',createdAt:100,updatedAt:100,items:[{taskId:'preserve-task',title:'Existing guitar task',goal:2}]}],practiceSessions:[{v:1,id:'preserve-session',date:'2026-12-24',startedAt:100,endedAt:200,status:'complete',items:[{taskId:'preserve-task',title:'Existing guitar task',category:'guitar',goal:1,done:1,skipped:false}],feedback:{effort:'easy',connection:'na',note:'Existing feedback'}}]};
const mime={'.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.html':'text/html'};
const server=http.createServer(async(req,res)=>{try{const name=new URL(req.url,'http://localhost').pathname;const file=path.resolve(process.cwd(),'.'+(name==='/'?'/index.html':name));if(!file.startsWith(process.cwd()+path.sep))throw Error();res.setHeader('Content-Type',mime[path.extname(file)]||'text/plain');res.end(await fs.readFile(file))}catch{res.statusCode=404;res.end('Not found')}});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${server.address().port}/`;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:'dark'});
 await context.addInitScript(data=>{if(!localStorage.getItem('musiclab.data'))localStorage.setItem('musiclab.data',JSON.stringify(data))},fixture);
 let page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'#vocal');await page.evaluate(()=>navigator.serviceWorker.ready);await page.getByRole('button',{name:'스— 호흡 확인 열기',exact:true}).click();
 assert.equal(await page.locator('#breath-seconds').inputValue(),'3');
 assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true,'390px viewport has no horizontal overflow');
 await page.getByRole('button',{name:'준비되면 시작',exact:true}).click();
 const box=await page.getByRole('button',{name:'여기서 끝내기',exact:true}).boundingBox();assert.ok(box.height>=44);
 await fs.mkdir('tests/artifacts',{recursive:true});const runningImage=await page.screenshot({path:'tests/artifacts/breath-mobile-running.png',fullPage:true});if(process.env.CI)for(let i=0;i<runningImage.toString('base64').length;i+=4000)console.log('BREATH_IMAGE_RUNNING:'+String(i).padStart(8,'0')+':'+runningImage.toString('base64').slice(i,i+4000));
 await page.getByRole('heading',{name:'설정 시간이 끝났어요.',exact:true}).waitFor({timeout:6500});
 await page.getByRole('radio',{name:'흔들리거나 세짐',exact:true}).check();await page.getByRole('radio',{name:'조여서 잡음',exact:true}).check();
 await page.getByRole('button',{name:'관찰 마치고 쉬기',exact:true}).click();
 await page.waitForTimeout(700);assert.equal(await page.locator('#breath-seconds').inputValue(),'3');
 await page.locator('#breath-seconds').selectOption('2');await page.getByRole('button',{name:'충분히 쉬었어요 · 준비되면 시작',exact:true}).click();
 await page.getByRole('button',{name:'여기서 끝내기',exact:true}).click();
 await page.getByRole('heading',{name:'여기서 끝냈어요.',exact:true}).waitFor();
 await page.getByRole('radio',{name:'덜 흔들림',exact:true}).check();await page.getByRole('radio',{name:'힘을 더 주지 않음',exact:true}).check();
 await page.reload();await page.getByRole('button',{name:'임시 관찰 이어서 보기',exact:true}).click();
 assert.equal(await page.getByRole('radio',{name:'힘을 더 주지 않음',exact:true}).isChecked(),true,'unsaved-to-history observation survives reload');
 await page.getByRole('button',{name:'관찰 마치고 쉬기',exact:true}).click();await page.getByRole('button',{name:'충분히 쉬었어요 · 준비되면 시작',exact:true}).click();
 // Navigation through the actual UI interrupts the third timer.
 await page.getByRole('link',{name:'기타',exact:true}).first().click();
 await page.getByRole('link',{name:'보컬',exact:true}).first().click();await page.getByRole('button',{name:'임시 관찰 이어서 보기',exact:true}).click();
 assert.equal(await page.getByRole('heading',{name:'여기서 끝냈어요.',exact:true}).isVisible(),true);
 for(const field of ['sound','chest'])await page.locator(`input[name="breath-${field}"][value="unknown"]`).check();
 await page.getByRole('button',{name:'이번 묶음 결과 저장',exact:true}).click();
 assert.equal(await page.locator('#breath-save').count(),0,'save control is removed after success');
 await page.reload();await page.getByRole('link',{name:'기록',exact:true}).first().click();
 await page.locator('.breath-history summary').first().click();
 assert.equal(await page.locator('.breath-history .breath-result').count(),3);
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('musiclab.data')));
 assert.equal(stored.breathSessions.length,1);assert.equal(stored.breathSessions[0].attempts[0].end,'time');assert.equal(stored.breathSessions[0].attempts[1].end,'early');assert.equal(stored.breathSessions[0].attempts[2].reason,'navigation');
 for(const key of Object.keys(fixture))assert.deepEqual(stored[key],fixture[key],`preserved ${key}`);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true,'history fits mobile viewport');await page.screenshot({path:'tests/artifacts/breath-mobile-history.png',fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
 assert.deepEqual(errors,[]);
 // Exercise science/practice/history links through real controls.
 await page.getByRole('button',{name:'마지막 설정 2초로 다시 준비',exact:true}).click();
 assert.equal(await page.locator('#breath-seconds').inputValue(),'2');
 assert.equal(await page.locator('#breath-stop').count(),0,'repeat never starts automatically');
 await page.locator('#breath-seconds').selectOption('4');
 await page.getByRole('button',{name:'호흡 설명 보기',exact:true}).click();
 await page.getByRole('heading',{name:'숨을 더 밀면 편해질까?',exact:true}).waitFor();
 await page.getByRole('button',{name:'스— 호흡 확인 해보기',exact:true}).click();
 assert.equal(await page.locator('#breath-seconds').inputValue(),'4','science link preserves draft');
 await page.getByRole('button',{name:'내 연습으로',exact:true}).click();
 await page.getByRole('button',{name:'내 연습 목록에 추가',exact:true}).click();
 assert.equal(await page.locator('#task-title').inputValue(),'스— 호흡 확인');
 await page.getByRole('button',{name:'연습 저장',exact:true}).click();
 const linked=await page.evaluate(()=>JSON.parse(localStorage.getItem('musiclab.data')));
 assert.equal(linked.tasks.filter(t=>t.title==='스— 호흡 확인').length,1);
 assert.deepEqual(linked.breathSessions,stored.breathSessions);
 await page.reload();
 assert.equal(await page.getByRole('checkbox',{name:/스— 호흡 확인/}).count(),1);
 await page.getByRole('link',{name:'기록',exact:true}).first().click();
 await page.locator('.breath-history summary').first().click();
 await page.getByRole('button',{name:'마지막 설정 2초로 다시 준비',exact:true}).click();
 assert.equal(await page.locator('#breath-seconds').inputValue(),'4','repeat preserves active draft');
 assert.equal(await page.locator('#breath-stop').count(),0);
 // A 360px viewport exercises the narrowest supported phone layout.
 const narrow=await browser.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:'dark'});await narrow.addInitScript(data=>localStorage.setItem('musiclab.data',JSON.stringify(data)),stored);page=await narrow.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'#vocal');await page.evaluate(()=>navigator.serviceWorker.ready);await page.getByRole('button',{name:'스— 호흡 확인 열기',exact:true}).click();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true,'360px has no horizontal overflow');
 const narrowImage=await page.screenshot({path:'tests/artifacts/breath-mobile-360.png',fullPage:true});if(process.env.CI)for(let i=0;i<narrowImage.toString('base64').length;i+=4000)console.log('BREATH_IMAGE_NARROW:'+String(i).padStart(8,'0')+':'+narrowImage.toString('base64').slice(i,i+4000));
 // Storage failure is injected only in this synthetic test context.
 await page.getByRole('button',{name:'준비되면 시작',exact:true}).click();await page.getByRole('button',{name:'여기서 끝내기',exact:true}).click();
 await page.evaluate(()=>{window.testStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='musiclab.data')throw new DOMException('Test quota','QuotaExceededError');return window.testStorageSet.call(this,k,v)}});
 await page.getByRole('radio',{name:'덜 흔들림',exact:true}).check();await page.getByRole('radio',{name:'힘을 더 주지 않음',exact:true}).check();
 await page.getByRole('button',{name:'이번 묶음 결과 저장',exact:true}).click();assert.match(await page.locator('#breath-save-state').innerText(),/결과 저장 실패/);
 assert.equal(await page.getByRole('radio',{name:'힘을 더 주지 않음',exact:true}).isChecked(),true);
 await page.evaluate(()=>{Storage.prototype.setItem=window.testStorageSet});await page.getByRole('button',{name:'이번 묶음 결과 저장',exact:true}).click();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('musiclab.data')).breathSessions.length),2);
 // A fresh context verifies the full service-worker shell, including offline reload.
 const offline=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'}),offlinePage=await offline.newPage();
 await offlinePage.goto(base+'#vocal');await offlinePage.evaluate(()=>navigator.serviceWorker.ready);await offlinePage.reload();
 await offline.setOffline(true);await offlinePage.reload();await offlinePage.getByRole('button',{name:'스— 호흡 확인 열기',exact:true}).click();
 assert.equal(await offlinePage.locator('#breath-seconds').inputValue(),'3');
 await offline.close();await narrow.close();await context.close();
 console.log('Real Chromium checks passed: 390/360px dark mobile layouts, real timer/end, manual stop/rest, navigation, observations/reload, save/deduplication, legacy preservation, injected failure/retry and offline shell.');
 }catch(error){for(const ctx of browser.contexts())for(const p of ctx.pages()){try{console.log('MOBILE_DIAGNOSTIC',JSON.stringify(await p.evaluate(()=>({width:innerWidth,height:innerHeight,clientWidth:document.documentElement.clientWidth,overflow:[...document.querySelectorAll('body *')].filter(n=>n.getBoundingClientRect().right>document.documentElement.clientWidth+1).slice(0,12).map(n=>({tag:n.tagName,cls:n.className,id:n.id,right:n.getBoundingClientRect().right,width:n.getBoundingClientRect().width})),scrollY,visual:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale},links:[...document.querySelectorAll('.mobile-nav a')].map(n=>({text:n.textContent,rect:n.getBoundingClientRect().toJSON(),z:getComputedStyle(n.parentElement).zIndex}))}))));const im=await p.screenshot({fullPage:true});for(let i=0;i<im.toString('base64').length;i+=4000)console.log('BREATH_IMAGE_FAILURE:'+String(i).padStart(8,'0')+':'+im.toString('base64').slice(i,i+4000))}catch{}}throw error}finally{await browser.close()}
})().then(()=>server.close()).catch(e=>{console.error(e);server.close();process.exitCode=1});
