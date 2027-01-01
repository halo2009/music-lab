const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
async function scenario(stale){
 const requests=[],writes=[];let opened=false;
 const context={URL,Request:class{constructor(url,opts){this.url=String(url);this.cache=opts.cache}},self:{registration:{scope:'https://example.test/music-lab/'},location:{origin:'https://example.test'},clients:{claim:async()=>{}},addEventListener(){}},fetch:async req=>{requests.push(req);const path=new URL(req.url).pathname;const text=path.endsWith('/app.js')?"const VERSION='"+(stale?'0.3.0':'0.30.1')+"'":'PREVIEW 0.30.1';return {ok:true,clone(){return this},text:async()=>text}},caches:{open:async()=>{opened=true;return {put:async(url)=>writes.push(url)}}}};
 vm.createContext(context);vm.runInContext(readFileSync('sw.js','utf8'),context);
 if(stale){await assert.rejects(vm.runInContext('installShell()',context));assert.equal(opened,false);assert.equal(writes.length,0)}else{await vm.runInContext('installShell()',context);assert.equal(writes.length,15);assert.equal(requests.every(r=>r.cache==='no-store'&&new URL(r.url).searchParams.get('release')==='0.30.1'),true);assert.equal(writes.every(u=>!u.includes('?')),true)}
}
(async()=>{await scenario(false);await scenario(true);console.log('Update cache checks passed: fresh versioned requests, canonical cache keys, stale app rejection.')})().catch(e=>{console.error(e);process.exitCode=1});



