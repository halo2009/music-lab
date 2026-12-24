const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=readFileSync('app.js','utf8');
assert.equal(/name="id"/.test(readFileSync('index.html','utf8')),false,'task field must not shadow form.id');
new vm.Script(source);new vm.Script(readFileSync('sw.js','utf8'));
function setup(raw){
 const disk=new Map();if(raw!==undefined)disk.set('musiclab.data',raw);
 const elements=new Map(),events={};const el=()=>({textContent:'',innerHTML:'',style:{},dataset:{},open:false,hidden:true,value:'',id:'',reportValidity(){return true},scrollIntoView(){},addEventListener(){},reset(){},focus(){},close(){this.open=false},showModal(){this.open=true}});
 const c={Date,JSON,Number,String,Array,Object,Math,Error,Map,Set,RegExp,Promise,setTimeout:()=>0,clearTimeout(){},crypto:{randomUUID:()=> 'generated-id'},location:{hash:'#home'},navigator:{onLine:true},localStorage:{getItem:k=>disk.get(k)||null,setItem:(k,v)=>disk.set(k,v)},document:{querySelector:s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll:()=>[el(),el()],addEventListener(name,callback){events[name]=callback}},window:{addEventListener(){}},confirm:()=>true};
 vm.createContext(c);vm.runInContext(source,c);return {disk,c,elements,events,run:code=>vm.runInContext(code,c)};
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

(async()=>{
 const app=setup();app.c.crypto={};
 app.run("openTask(null,null,'guitar');$('#task-title').value=' 기타 크로매틱 ';$('#task-detail').value='운지 확인';");
 const click={id:'save-task',dataset:{},hasAttribute(){return false}};
 await app.events.click({target:{closest(){return click}}});
 assert.equal(app.run('data.tasks.length'),1,'save button creates a task');
 assert.equal(app.run('data.tasks[0].title'),'기타 크로매틱');
 assert.equal(app.run('data.tasks[0].category'),'guitar');
 assert.equal(app.run("$('#task-editor').hidden"),true,'editor closes after successful save');
 const record=app.disk.get('musiclab.data');const restored=setup(record);
 assert.equal(restored.run("scopedTasks('guitar').length"),1);
 assert.equal(restored.run("scopedTasks('vocal').length"),0);
 assert.equal(restored.run("scopedTasks('all').length"),1);
 app.run("openTask(data.tasks[0]);$('#task-title').value='수정된 연습';");
 app.events.submit({target:{id:{value:'shadowed-form-property'},getAttribute(name){return name==='id'?'task-form':null}},preventDefault(){}});
 assert.equal(app.run('data.tasks.length'),1,'editing retains ID');
 assert.equal(app.run('data.tasks[0].title'),'수정된 연습');
 assert.equal(app.run("scopedTasks('guitar').length"),1);
 const blocked=setup();blocked.run("openTask(null,null,'vocal');$('#task-title').value='저장 실패 테스트';");blocked.c.localStorage.setItem=()=>{throw Error('quota')};
 await blocked.events.click({target:{closest(){return click}}});
 assert.equal(blocked.run('data.tasks.length'),0);
 assert.equal(blocked.run("$('#task-editor').hidden"),false);
 assert.equal(blocked.run("$('#task-title').value"),'저장 실패 테스트');
 assert.equal(blocked.run("$('#task-error').hidden"),false);
 const legacy=setup(old);assert.equal(legacy.run("scopedTasks('general').length"),1,'uncategorized legacy tasks stay available');
 assert.equal(legacy.run("valid({...data,tasks:[{...data.tasks[0],category:'unknown'}]})"),false);

 const update=setup();let activated=0;update.c.fetch=async()=>({ok:true,json:async()=>({version:'next'})});update.c.confirm=()=>{throw Error('Update must not show native confirmation')};update.c.testReg={update:async()=>{},waiting:{postMessage(){activated++}}};update.run('updateRegistration=testReg');await update.run('applyUpdate()');assert.equal(activated,1,'ready update applies without confirmation');update.run("draftNote.text='unsaved'");await update.run('applyUpdate()');assert.equal(activated,1,'unsaved input blocks update');
 console.log('Task interaction checks passed: save click, UUID fallback, reload, category isolation, Enter/edit, failure feedback, legacy category.');
})().catch(error=>{console.error(error);process.exitCode=1});
