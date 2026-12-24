const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=readFileSync('app.js','utf8');
new vm.Script(source);new vm.Script(readFileSync('sw.js','utf8'));
function setup(raw){
 const disk=new Map();if(raw!==undefined)disk.set('musiclab.data',raw);
 const elements=new Map();const el=()=>({textContent:'',innerHTML:'',style:{},dataset:{},open:false,addEventListener(){},reset(){},focus(){},close(){this.open=false},showModal(){this.open=true}});
 const c={Date,JSON,Number,String,Array,Object,Math,Error,Map,Set,RegExp,Promise,setTimeout:()=>0,clearTimeout(){},crypto:{randomUUID:()=> 'generated-id'},location:{hash:'#home'},navigator:{onLine:true},localStorage:{getItem:k=>disk.get(k)||null,setItem:(k,v)=>disk.set(k,v)},document:{querySelector:s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll:()=>[el(),el()],addEventListener(){}},window:{addEventListener(){}},confirm:()=>true};
 vm.createContext(c);vm.runInContext(source,c);return {disk,c,run:code=>vm.runInContext(code,c)};
}
const t=setup();assert.equal(t.run('valid(emptyData())'),true);
t.run("mutate(d=>{d.tasks.push({id:'legacy-task',title:'기존 연습',detail:'메모'});d.notes.push({id:'legacy-note',song:'곡',text:'피드백',date:'2026-12-24'});d.checks['2026-12-24']=['legacy-task']})");
const old=t.disk.get('musiclab.data');const reload=setup(old);
assert.equal(reload.run("data.tasks[0].title==='기존 연습' && data.notes[0].text==='피드백' && data.checks['2026-12-24'][0]==='legacy-task'"),true,'existing v1 data survives reload');
assert.equal(t.run("mutate(d=>{d.tasks[0].title='수정'})"),true);
assert.equal(JSON.parse(t.disk.get('musiclab.previous')).tasks[0].title,'기존 연습');
assert.equal(t.run("data.checks['2026-12-24'][0]"),'legacy-task');
assert.equal(t.run("valid({...emptyData(),checks:{'2026-02-30':['x']}})"),false);
assert.equal(t.run("valid({...emptyData(),tasks:[{id:'x',title:'x',detail:''},{id:'x',title:'y',detail:''}]})"),false);
assert.equal(t.run("valid({...emptyData(),schemaVersion:99})"),false);
t.disk.set('musiclab.data','other-tab');assert.equal(t.run("mutate(d=>{d.bpm=90})"),false);assert.equal(t.run('data.bpm'),80);assert.equal(t.disk.get('musiclab.data'),'other-tab');
const fail=setup();fail.c.localStorage.setItem=()=>{throw Error('quota')};assert.equal(fail.run("mutate(d=>{d.bpm=100})"),false);assert.equal(fail.run('data.bpm'),80);
const corrupt=setup('{broken');assert.equal(corrupt.run('loadError'),true);assert.equal(corrupt.run('commit(emptyData(),{recover:true})'),true);assert.equal(corrupt.run('loadError'),false);
assert.equal(t.run("escapeHTML('<img onerror=1>')"),'&lt;img onerror=1&gt;');
console.log('Storage regression checks passed: legacy data, snapshots, invalid backup, concurrent writes, failed save, recovery, escaping.');
