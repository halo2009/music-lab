const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=readFileSync('app.js','utf8');
assert.equal(/name="id"/.test(readFileSync('index.html','utf8')),false,'task field must not shadow form.id');
new vm.Script(source);new vm.Script(readFileSync('sw.js','utf8'));
function setup(raw,failBackup=false){
 const disk=new Map();if(raw!==undefined)disk.set('musiclab.data',raw);
 const elements=new Map(),events={};const el=()=>({textContent:'',innerHTML:'',style:{},dataset:{},open:false,hidden:true,value:'',id:'',reportValidity(){return true},scrollIntoView(){},addEventListener(){},reset(){},focus(){},close(){this.open=false},showModal(){this.open=true}});
 const c={FormData:class{constructor(form){this.fields=form.fields||{}}get(name){return this.fields[name]??null}},Date,JSON,Number,String,Array,Object,Math,Error,Map,Set,RegExp,Promise,setTimeout:()=>0,clearTimeout(){},crypto:{randomUUID:()=> 'generated-id'},location:{hash:'#home'},navigator:{onLine:true},localStorage:{getItem:k=>disk.get(k)||null,setItem:(k,v)=>{if(failBackup&&k==='musiclab.before-hiss-removal-0.30.1')throw Error('backup quota');disk.set(k,v)}},document:{querySelector:s=>{if(!elements.has(s))elements.set(s,el());return elements.get(s)},querySelectorAll:()=>[el(),el()],addEventListener(name,callback){events[name]=callback}},window:{addEventListener(){}},confirm:()=>true};
 vm.createContext(c);vm.runInContext(readFileSync("chord-library.js","utf8"),c);vm.runInContext(readFileSync("fretboard.js","utf8"),c);vm.runInContext(readFileSync("vocal-practice.js","utf8"),c);vm.runInContext(readFileSync("vocal-training.js","utf8"),c);vm.runInContext(readFileSync("vocal-science.js","utf8"),c);vm.runInContext(readFileSync('practice-session.js','utf8'),c);vm.runInContext(readFileSync('breath-check.js','utf8'),c);vm.runInContext(source,c);return {disk,c,elements,events,run:code=>vm.runInContext(code,c)};
}
const t=setup();assert.equal(t.run('valid(emptyData())'),true);
t.run("mutate(d=>{d.tasks.push({id:'legacy-task',title:'기존 연습',detail:'메모'});d.notes.push({id:'legacy-note',song:'곡',text:'피드백',date:'2026-12-24'});d.checks['2026-12-24']=['legacy-task']})");
assert.equal(t.run("valid({...data,metroSound:{enabled:true,volume:25}})"),true,'legacy audio settings remain valid');
assert.equal(t.run("valid({...data,metroSound:{enabled:true,volume:25,voice:'wood',display:'pendulum'}})"),true);
assert.equal(t.run("valid({...data,metroSound:{enabled:true,volume:25,voice:'bad'}})"),false);
assert.equal(t.run("valid({...data,metroSound:{enabled:false,volume:25,display:'audio'}})"),false);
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

 const guitar=setup();
 guitar.run("applyWheelSetting('guitar-bpm','90');applyWheelSetting('guitar-pattern','1432');applyWheelSetting('guitar-subdivision','2');saveGuitar(true)");
 assert.equal(guitar.run("data.guitarBests['1432:2']"),90);
 guitar.run("applyWheelSetting('guitar-bpm','70');saveGuitar(true)");
 assert.equal(guitar.run("data.guitarBests['1432:2']"),90,'lower BPM cannot replace best');
 guitar.run("applyWheelSetting('guitar-subdivision','4');saveGuitar(true)");
 assert.equal(guitar.run("data.guitarBests['1432:4']"),70);
 const guitarReload=setup(guitar.disk.get('musiclab.data'));assert.equal(guitarReload.run("data.guitarBests['1432:2']"),90);
 guitar.run("mutate(d=>{d.guitarSettings.startFret=4;d.guitarSettings.endFret=8;d.guitarSettings.direction='down'})");
 assert.equal(guitar.run('guitarSettings().startFret'),1);assert.equal(guitar.run('guitarSettings().endFret'),12);assert.equal(guitar.run('guitarSettings().direction'),'round');
 assert.equal(guitar.run("guitarPractice().includes('name=\"startFret\"')"),false);
 assert.equal(guitar.run("guitarPractice().includes('이동 방향')"),false);
 assert.equal(guitar.run("applyWheelSetting('guitar-bpm','999')"),false);
 assert.equal(guitar.run("validPattern('1123')"),false);assert.equal(guitar.run("validPattern('1324')"),true);
 assert.equal(guitar.run("valid({...data,guitarBests:{'1324:9':90}})"),false);
 assert.equal(guitar.run("fretRoute({startFret:3,endFret:3,direction:'round'}).join(',')"),'3');
 const custom=setup();
 assert.equal(custom.run("wheelOptions('guitar-pattern').length"),24);
 assert.equal(custom.run("wheelOptions('guitar-pattern').map(x=>x[0]).join(',')"),'1234,1243,1324,1342,1423,1432,2134,2143,2314,2341,2413,2431,3124,3142,3214,3241,3412,3421,4123,4132,4213,4231,4312,4321');
 assert.equal(custom.run("guitarPractice().includes('guitar-pattern-form')"),false);
 assert.equal(custom.run("applyWheelSetting('guitar-pattern','3124')"),true);
 const customReload=setup(custom.disk.get('musiclab.data'));
 assert.equal(customReload.run('data.pattern'),'3124');
 console.log('Chromatic checks passed: 24 ordered presets, no add form, selection/reload, fret route, preserved best BPM and rejected ranges.');

 const dictionary=setup();dictionary.run("guitarTab='chords';chordQuery='CM7'");
 assert.equal(dictionary.run("filteredChords().some(c=>c.id==='Cmaj7')"),true);
 assert.equal(dictionary.run("filteredChords().some(c=>c.id==='Cm7')"),false);
 dictionary.run("chordQuery='Cm7'");assert.equal(dictionary.run("filteredChords().some(c=>c.id==='Cm7')"),true);
 dictionary.run("chordQuery='';chordRoot='D'");assert.equal(dictionary.run("filteredChords().every(c=>c.root==='D')"),true);
 dictionary.run("selectedChord='Am7';mutate(d=>{d.favoriteChords=['Am7']});chordFavoritesOnly=true;chordRoot='all'");
 assert.equal(dictionary.run("filteredChords().map(c=>c.id).join(',')"),'Am7');
 const favoriteReload=setup(dictionary.disk.get('musiclab.data'));assert.equal(favoriteReload.run("data.favoriteChords[0]"),'Am7');
 assert.equal(dictionary.run("valid({...data,favoriteChords:['<script>']})"),false);
 assert.equal(dictionary.run("chordDictionary().includes('undefined')"),false);

 await dictionary.events.click({target:{closest(){return {id:'chord-to-practice',dataset:{},hasAttribute(){return false}}}}});
 assert.equal(dictionary.run("$('#task-detail').value.includes('\\n')"),true,'practice template uses a real newline');
 assert.equal(dictionary.run("$('#task-category').value"),'guitar');

 const routes=setup();routes.c.history={replaceState(a,b,hash){routes.c.location.hash=hash}};
 routes.c.location.hash='#guitar-chords';routes.run('render()');assert.equal(routes.c.location.hash,'#guitar');
 routes.run("guitarTab='practice';render()");assert.equal(routes.run('guitarTab'),'practice','direct chord links must not lock the selected tab');
 routes.c.location.hash='#vocal-notes';routes.run('render()');assert.equal(routes.c.location.hash,'#vocal');
 routes.run("tab='practice';render()");assert.equal(routes.run('tab'),'practice','quick note link must allow switching to practice');

 const board=setup();board.run("mutate(d=>{d.fretboard={root:9,scale:'minorPent',display:'degrees',range:'middle'}})");
 const boardReload=setup(board.disk.get('musiclab.data'));assert.equal(boardReload.run('data.fretboard.root'),9);assert.equal(boardReload.run('data.fretboard.display'),'degrees');
 assert.equal(board.run("valid({...data,fretboard:{...data.fretboard,root:99}})"),false);
 assert.equal(board.run("fretboardView().includes('undefined')"),false);
 await board.events.click({target:{closest(){return {id:'scale-to-practice',dataset:{},hasAttribute(){return false}}}}});
 assert.equal(board.run("$('#task-title').value"),'A 마이너 펜타토닉 스케일');
 assert.equal(board.run("$('#task-detail').value.includes('\\n')"),true);

 const theme=setup();theme.c.window.matchMedia=()=>({matches:true});assert.equal(theme.run("resolveTheme('system')"),'dark');
 assert.equal(theme.run("resolveTheme('light')"),'light');
 await theme.events.click({target:{closest(){return {id:'theme-toggle',dataset:{},hasAttribute(){return false}}}}});
 assert.equal(theme.run('data.theme'),'light');
 const themeReload=setup(theme.disk.get('musiclab.data'));assert.equal(themeReload.run("resolveTheme()"),'light');
 assert.equal(theme.run("valid({...data,theme:'unknown'})"),false);
 const choices=setup();
 choices.run("changeFretSetting('root','9')");
 assert.equal(choices.run('data.fretboard.root'),9);
 choices.run("fretSelection={string:6,fret:5};changeFretSetting('range','top')");
 assert.equal(choices.run('data.fretboard.range'),'top');assert.equal(choices.run('fretSelection'),null);
 choices.run("changeFretSetting('display','degrees')");assert.equal(choices.run('data.fretboard.display'),'degrees');
 choices.c.document.querySelectorAll=()=>[];
 await choices.events.click({target:{closest(){return {id:'',dataset:{fret:'24',string:'6'},hasAttribute(name){return name==='data-fret'}}}}});
 assert.equal(choices.run('fretSelection.fret'),24);
 assert.equal(choices.run("fretboardSelection().includes('24프렛')"),true);
 assert.equal(choices.run("fretboardView().includes('<select')"),false,'fretboard controls use direct choices');
 console.log('Theme and choice checks passed: system theme, manual override, reload, direct selection, range handling and fret 24.');

 const science=setup();
 science.run("tab='science';location.hash='#vocal';render()");
 assert.equal(science.elements.get('#content').innerHTML.includes('science-title'),true);
 const beforeScience=science.disk.get('musiclab.data');
 await science.events.click({target:{closest(){return {id:'',dataset:{},hasAttribute(name){return name==='data-science-practice'}}}}});
 assert.equal(science.elements.get('#task-title').value,'레슨에서 소리 변화 관찰하기');
 assert.equal(science.elements.get('#task-category').value,'vocal');
 assert.equal(science.elements.get('#task-form').dataset.dirty,'true');
 assert.equal(science.disk.get('musiclab.data'),beforeScience,'template must not save without explicit user action');
 console.log('Science interaction checks passed: lesson renders, editable vocal template, no implicit save.');
 for(const [unit,title] of [['pressure','호흡·압력 레슨 확인'],['methods','발성 연습의 목표와 변화 기록']]){
  await science.events.click({target:{closest(){return {id:'',dataset:{scienceUnit:unit},hasAttribute(name){return name==='data-science-unit'}}}}});
  assert.equal(science.run('scienceUnit'),unit);
  const beforeTemplate=science.disk.get('musiclab.data');
  await science.events.click({target:{closest(){return {id:'',dataset:{},hasAttribute(name){return name==='data-science-practice'}}}}});
  assert.equal(science.elements.get('#task-title').value,title);
  assert.equal(science.elements.get('#task-category').value,'vocal');
  assert.equal(science.disk.get('musiclab.data'),beforeTemplate,'unit templates require explicit save');
 }
 await science.events.click({target:{closest(){return {id:'',dataset:{scienceUnit:'invalid'},hasAttribute(name){return name==='data-science-unit'}}}}});
 assert.equal(science.run('scienceUnit'),'methods','unknown unit cannot replace current lesson');
 const practiceApp=setup();
 const practiceClick=id=>({target:{closest(){return {id:'',dataset:{vocalPractice:id},hasAttribute(name){return name==='data-vocal-practice'}}}}});
 for(const id of ['liptrill','humming','straw','vfe','resonant','flow','mix','belting']){
  const snapshot=practiceApp.disk.get('musiclab.data');
  await practiceApp.events.click(practiceClick(id));
  assert.equal(practiceApp.run("$('#task-title').value"),practiceApp.run('VocalPractice.template('+JSON.stringify(id)+').title'));
  assert.equal(practiceApp.run("$('#task-detail').value"),practiceApp.run('VocalPractice.template('+JSON.stringify(id)+').detail'));
  assert.equal(practiceApp.disk.get('musiclab.data'),snapshot,'guide selection cannot implicitly save');
 }
 await practiceApp.events.click({target:{closest(){return {id:'save-task',hasAttribute(){return false}}}}});
 assert.equal(practiceApp.run('data.tasks.length'),1);
 const practiceReload=setup(practiceApp.disk.get('musiclab.data'));
 assert.equal(practiceReload.run('data.tasks[0].detail'),practiceApp.run("VocalPractice.template('belting').detail"));
 await practiceApp.events.click(practiceClick('liptrill'));practiceApp.c.confirm=()=>false;
 const draft=practiceApp.run("$('#task-detail').value");
 await practiceApp.events.click(practiceClick('straw'));
 assert.equal(practiceApp.run("$('#task-detail').value"),draft,'declining draft replacement keeps original guide');
 await practiceApp.events.click(practiceClick('unknown'));assert.equal(practiceApp.run("$('#task-detail').value"),draft);
 console.log('Detailed guide checks passed: eight templates, explicit save, reload, draft replacement cancellation.');
 const patternApp=setup();
 const patternClick=id=>({target:{closest(){return {id:'',dataset:{vocalPattern:id},hasAttribute(name){return name==='data-vocal-pattern'}}}}});
 for(const id of ['vowel-a','vowel-e','vowel-i','vowel-o','vowel-u','up','down','round']){
  const raw=patternApp.disk.get('musiclab.data');await patternApp.events.click(patternClick(id));
  assert.equal(patternApp.run("$('#task-detail').value"),patternApp.run('VocalPatterns.template('+JSON.stringify(id)+').detail'));
  assert.equal(patternApp.run("$('#task-category').value"),'vocal');
  assert.equal(patternApp.disk.get('musiclab.data'),raw);
 }
 await patternApp.events.click({target:{closest(){return {id:'save-task',hasAttribute(){return false}}}}});
 const patternReload=setup(patternApp.disk.get('musiclab.data'));
 assert.equal(patternReload.run('data.tasks[0].detail'),patternApp.run("VocalPatterns.template('round').detail"));
 await patternApp.events.click(patternClick('up'));patternApp.c.confirm=()=>false;
 const patternDraft=patternApp.run("$('#task-detail').value");await patternApp.events.click(patternClick('down'));
 assert.equal(patternApp.run("$('#task-detail').value"),patternDraft);
 console.log('Vocal pattern checks passed: five templates, explicit save, reload, cancellation.');

 const wheelMarkup=setup();assert.equal(wheelMarkup.run("(fretboardView().match(/data-fret-wheel=/g)||[]).length"),4);
 assert.equal(wheelMarkup.run("(fretboardView().match(/role=\"spinbutton\"/g)||[]).length"),4);
 assert.equal(wheelMarkup.run("(fretboardView().match(/data-fret-setting=/g)||[]).length"),0,'settings never open a choice list');
 console.log('Task interaction checks passed: save click, UUID fallback, reload, category isolation, Enter/edit, failure feedback, legacy category.');
})().catch(error=>{console.error(error);process.exitCode=1});


const tempoRecall=setup();
tempoRecall.run("mutate(d=>{d.tasks=[{id:'keep',title:'Keep',detail:'memo',category:'guitar'}];d.checks['2026-12-24']=['keep'];d.bpm=96;d.guitarBests={'1234:1':130}})");
const tempoLegacy=JSON.parse(tempoRecall.disk.get('musiclab.data'));
assert.equal(tempoRecall.run("applyWheelSetting('guitar-pattern','2134')"),true);
assert.equal(tempoRecall.run("data.bpm"),96,'first pattern retains current BPM');
tempoRecall.run("applyWheelSetting('guitar-bpm','72');applyWheelSetting('guitar-pattern','1234')");
assert.equal(tempoRecall.run("data.bpm"),96,'returns to last BPM, never best BPM');
tempoRecall.run("applyWheelSetting('guitar-pattern','2134')");
assert.equal(tempoRecall.run("data.bpm"),72);
const recalled=setup(tempoRecall.disk.get('musiclab.data'));
recalled.run("applyWheelSetting('guitar-pattern','1234')");
assert.equal(recalled.run("data.bpm"),96,'recall survives reload');
assert.equal(recalled.run("data.metronome.bpm"),96,'shared metronome settings agree');
for(const key of ['tasks','notes','checks','guitarBests'])assert.deepEqual(JSON.parse(tempoRecall.disk.get('musiclab.data'))[key],tempoLegacy[key]);
assert.equal(recalled.run("valid({...data,guitarTempos:{'1123':80}})"),false);
assert.equal(recalled.run("valid({...data,guitarTempos:{'1234':241}})"),false);
const failBefore=recalled.disk.get('musiclab.data');recalled.c.localStorage.setItem=()=>{throw Error('quota')};
assert.equal(recalled.run("applyWheelSetting('guitar-pattern','2134')"),false);
assert.equal(recalled.run("data.pattern"),'1234');assert.equal(recalled.run("data.bpm"),96);assert.equal(recalled.disk.get('musiclab.data'),failBefore);
assert.match(recalled.run("guitarMessage"),/저장 실패/);
assert.match(recalled.run("taskPanel('guitar')"),/data-task-editor-slot/);
const simple=setup();simple.run("openTask(null,null,'guitar')");
assert.equal(simple.run("$('#task-details').open"),false);
simple.run("$('#task-title').value='이름만으로 추가';saveTask()");
assert.equal(simple.run("data.tasks[0].title"),'이름만으로 추가');
assert.equal(simple.run("data.tasks[0].detail"),'');
assert.equal(simple.run("data.tasks[0].category"),'guitar');
console.log('Convenience: per-pattern last BPM/reload, first-use fallback, separate best records, atomic failure rollback, legacy data and name-only editor passed');

const accentStorage=setup();assert.equal(accentStorage.run("valid({...data,metroSound:{enabled:true,volume:25,accents:[false,true,false,true]}})"),true);
assert.equal(accentStorage.run("valid({...data,metroSound:{enabled:true,volume:25,accents:[1,0,0,0]}})"),false);
assert.equal(accentStorage.run("valid({...data,metroSound:{enabled:true,volume:25,accents:[true]}})"),false);
console.log('Accent storage: optional legacy field and four boolean values validated');

const archived={hissSettings:{strength:'weak',seconds:3,repeats:1,rest:10,auto:false,sameSetup:false},hissDraft:{v:1,id:'archived-draft',active:{checkpointSeconds:1,frames:[{t:.2,rms:.02,peak:.1,clipped:0}]}},hissSessions:[{id:'archived-record',acoustic:{summary:'retained'},body:{note:'old feedback'}}]};
const beforeRemoval=JSON.stringify({...JSON.parse(old),...archived});
const removed=setup(beforeRemoval);
assert.equal(removed.disk.get('musiclab.before-hiss-removal-0.30.1'),beforeRemoval,'exact original gets a separate local snapshot');
assert.equal(removed.disk.get('musiclab.data'),beforeRemoval,'loading must not rewrite or restart archived analysis');
assert.equal(removed.run('mutate(d=>{d.bpm=101})'),true);
for(const [k,v] of Object.entries(archived))assert.deepEqual(JSON.parse(removed.disk.get('musiclab.data'))[k],v,'archive field retained '+k);
const removedReload=setup(removed.disk.get('musiclab.data'));
assert.equal(removedReload.run('data.bpm'),101);
for(const [k,v] of Object.entries(archived))assert.deepEqual(JSON.parse(removedReload.disk.get('musiclab.data'))[k],v);
removed.disk.set('musiclab.before-hiss-removal-0.30.1','first-snapshot');
assert.equal(removed.run('commit(JSON.parse('+JSON.stringify(beforeRemoval)+'),{recover:true})'),true);
assert.equal(removed.disk.get('musiclab.before-hiss-removal-0.30.1'),'first-snapshot','regular commits never overwrite removal backup');
assert.equal(removed.run('vocal().includes("히싱 분석")'),false);
assert.equal(removed.run('records().includes("호흡 기능 변경 전 백업 내보내기")'),true);
for(const file of ['index.html','app.js','breath-check.js','sw.js','metronome.js'])assert.equal(/HissPractice|HissMicrophone|hiss-(?:microphone|practice|worklet|analysis)\\.js|getUserMedia/.test(readFileSync(file,'utf8')),false,file+' no microphone feature');
console.log('Hissing removal: exact pre-change snapshot, archived fields/reload/mutations, old no-mic practice and no microphone dependencies passed.');


const snapshotFailure=setup(beforeRemoval,true);assert.equal(snapshotFailure.disk.get("musiclab.data"),beforeRemoval);assert.equal(snapshotFailure.run("loadError"),false);assert.equal(snapshotFailure.run("records().includes('별도 사본을 만들지 못했어요')"),true);
