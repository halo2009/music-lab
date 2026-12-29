const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),events={},timers=new Map(),frames=new Map();let timerId=0,frameId=0,clock=0,allowSave=true;
const el=()=>({textContent:'',innerHTML:'',hidden:true,checked:true,value:'25',handlers:{},attributes:{},classList:{add(){},remove(){}},addEventListener(n,f){this.handlers[n]=f},setAttribute(k,v){this.attributes[k]=v},focus(){},scrollIntoView(){}});
const get=s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)};
function fakeContext(){const c={currentTime:0,state:'running',destination:{},starts:[],stops:[],frequencies:[],resume:async()=>{},createGain(){return {gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(v){this.value=v},cancelScheduledValues(){}},connect(){},disconnect(){}}},createOscillator(){const o={frequency:{value:0},connect(){},disconnect(){},start(time){c.starts.push(time);c.frequencies.push(o.frequency.value)},stop(time){c.stops.push(time)}};return o}};return c}
let audioContext=fakeContext();
const context={console,Math,Number,String,Array,Object,Date,Error,Set,Promise,data:{},performance:{now:()=>clock},fretChoice:()=>'',wheelOptions:()=>[],setTimeout:f=>{timers.set(++timerId,f);return timerId},clearTimeout:id=>timers.delete(id),requestAnimationFrame:f=>{frames.set(++frameId,f);return frameId},cancelAnimationFrame:id=>frames.delete(id),mutate:fn=>{if(!allowSave)return false;fn(context.data);return true},document:{hidden:false,querySelector:get,querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f},window:{AudioContext:function(){return audioContext},addEventListener:(n,f)=>events[n]=f},factory:()=>audioContext,stopped:[]};
vm.createContext(context);vm.runInContext(readFileSync('metronome.js','utf8'),context);const run=s=>vm.runInContext(s,context);
(async()=>{
 const engine=run("new MetroAudio(factory,message=>stopped.push(message))");
 assert.equal(await engine.prepare(),true);engine.begin({bpm:120,beats:3,subdivision:2},0.25);
 assert.deepEqual(audioContext.starts,[0.04]);assert.equal(audioContext.frequencies[0],1600);
 for(let i=1;i<=400;i++){audioContext.currentTime=i*0.025;context.clearTimeout(engine.timer);engine.schedule()}
 for(let i=0;i<audioContext.starts.length;i++)assert.ok(Math.abs(audioContext.starts[i]-(0.04+i*0.25))<1e-10,'audio slots derive from start time, without cumulative drift');
 assert.ok(audioContext.frequencies.includes(700));assert.ok(audioContext.frequencies.includes(1100));
 engine.stop();assert.equal(engine.nodes.size,0);assert.equal(engine.queue.length,0);assert.equal(engine.running,false);
 audioContext=fakeContext();const late=run("new MetroAudio(factory,message=>stopped.push(message))");await late.prepare();late.begin({bpm:120,beats:4,subdivision:1},0.25);audioContext.currentTime=5;const count=audioContext.starts.length;late.schedule();assert.equal(audioContext.starts.length,count,'stall does not produce a catch-up burst');assert.ok(context.stopped.length);late.stop();
 audioContext=fakeContext();let resume;audioContext.resume=()=>new Promise(resolve=>resume=resolve);const pending=run("new MetroAudio(factory,()=>{})");const promise=pending.prepare();pending.stop();resume();assert.equal(await promise,false,'stop cancels pending audio unlock');
 audioContext=fakeContext();await get('#metro-start').handlers.click();assert.equal(get('#metro-start').textContent,'정지');assert.equal(context.data.metronome.bpm,80);
 const m={field:'bpm',value:90};events['musiclab:metrosetting']({detail:m});assert.equal(m.accepted,false);
 get('#metro-volume').value='0';get('#metro-volume').handlers.input();assert.equal(context.data.metroSound.volume,0);
 events['musiclab:session-state']({detail:{tempo:{bpm:100,beats:3,subdivision:4}}});assert.equal(get('#metro-start').textContent,'시작');
 await get('#metro-start').handlers.click();assert.equal(context.data.metronome.bpm,100);
 context.document.hidden=true;events.visibilitychange();assert.equal(get('#metro-start').textContent,'시작');context.document.hidden=false;
 allowSave=false;await get('#metro-start').handlers.click();assert.equal(get('#metro-start').textContent,'시작','failed save prevents unrecorded playback');allowSave=true;
 audioContext.state='suspended';audioContext.onstatechange?.();assert.equal(get('#metro-start').textContent,'시작');
 console.log('Audio metronome: exact scheduling slots, accents, stop cleanup, no catch-up burst, pending cancellation, volume, settings lock, rest/hidden stop and failed-save protection passed');
})().catch(e=>{console.error(e);process.exitCode=1});
