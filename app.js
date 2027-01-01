'use strict';
const VERSION='0.30.1',KEY='musiclab.data',PREVIOUS_KEY='musiclab.previous';
const $=s=>document.querySelector(s);
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const emptyData=()=>({schemaVersion:1,tasks:[],notes:[],checks:{},bpm:80,pattern:'1234',bestBpm:null,lastPage:'home'});
let data=emptyData(),storageOK=true,loadError=false;
function validPattern(value){return typeof value==='string'&&/^[1-4]{4}$/.test(value)&&new Set(value).size===4}
function validTempo(m){return !!(m&&Number.isInteger(m.bpm)&&m.bpm>=30&&m.bpm<=240&&[2,3,4].includes(m.beats)&&[1,2,3,4].includes(m.subdivision))}
function validGuitarSettings(g){return g&&Number.isInteger(g.startFret)&&Number.isInteger(g.endFret)&&g.startFret>=1&&g.endFret<=21&&g.startFret<=g.endFret&&['up','down','round'].includes(g.direction)&&[1,2,3,4].includes(g.subdivision)&&Array.isArray(g.patterns)&&g.patterns.length<=24&&new Set(g.patterns).size===g.patterns.length&&g.patterns.every(validPattern)}
function guitarSettings(){return {...(data.guitarSettings||{subdivision:1,patterns:['1234','1243','1432']}),startFret:1,endFret:12,direction:'round'}}
function fretRoute(g){const up=Array.from({length:g.endFret-g.startFret+1},(_,i)=>g.startFret+i);return g.direction==='down'?up.reverse():g.direction==='round'?[...up,...up.slice(0,-1).reverse()]:up}
function valid(d){
 const text=(s,max)=>typeof s==='string'&&s.length<=max;
 const unique=xs=>new Set(xs).size===xs.length;
 const date=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const dt=new Date(s+'T12:00:00Z');return !Number.isNaN(dt.valueOf())&&dt.toISOString().slice(0,10)===s};
 const id=s=>text(s,100)&&/^[a-zA-Z0-9_-]+$/.test(s);
 return !!(d&&(d.guitarTempos===undefined||(d.guitarTempos&&typeof d.guitarTempos==='object'&&!Array.isArray(d.guitarTempos)&&Object.keys(d.guitarTempos).length<=24&&Object.entries(d.guitarTempos).every(([p,bpm])=>validPattern(p)&&Number.isInteger(bpm)&&bpm>=30&&bpm<=240)))&&(d.breathDraft===undefined||BreathCheck.validDraft(d.breathDraft))&&(d.breathSessions===undefined||BreathCheck.validHistory(d.breathSessions))&&(!(d.breathDraft&&d.breathSessions)||!d.breathSessions.some(s=>s.id===d.breathDraft.id))&&(d.metroSound===undefined||(d.metroSound&&typeof d.metroSound.enabled==='boolean'&&Number.isInteger(d.metroSound.volume)&&d.metroSound.volume>=0&&d.metroSound.volume<=100&&(d.metroSound.accents===undefined||(Array.isArray(d.metroSound.accents)&&d.metroSound.accents.length===4&&d.metroSound.accents.every(x=>typeof x==='boolean')))&&(d.metroSound.voice===undefined||['soft','wood','block','rim','bell','glass','low','digital','round','tick'].includes(d.metroSound.voice))&&(d.metroSound.display===undefined||['audio','pendulum','dots'].includes(d.metroSound.display))&&(d.metroSound.display!=='audio'||d.metroSound.enabled)))&&(d.practiceSets===undefined||PracticeSets.valid(d.practiceSets))&&(d.practiceSession===undefined||PracticeSession.validDraft(d.practiceSession))&&(d.practiceSessions===undefined||PracticeSession.validHistory(d.practiceSessions))&&(d.theme===undefined||['system','light','dark'].includes(d.theme))&&(d.fretboard===undefined||FretboardTheory.valid(d.fretboard))&&(d.favoriteChords===undefined||(Array.isArray(d.favoriteChords)&&d.favoriteChords.length<=100&&new Set(d.favoriteChords).size===d.favoriteChords.length&&d.favoriteChords.every(c=>typeof c==='string'&&/^[A-G](?:maj7|m7|7|m)?$/.test(c))))&&(d.guitarSettings===undefined||validGuitarSettings(d.guitarSettings))&&(d.guitarBests===undefined||(d.guitarBests&&typeof d.guitarBests==='object'&&!Array.isArray(d.guitarBests)&&Object.entries(d.guitarBests).every(([key,bpm])=>{const [p,s]=key.split(':');return key===p+':'+s&&validPattern(p)&&['1','2','3','4'].includes(s)&&Number.isInteger(bpm)&&bpm>=30&&bpm<=240})))&&(d.metronome===undefined||(d.metronome&&Number.isInteger(d.metronome.bpm)&&d.metronome.bpm>=30&&d.metronome.bpm<=240&&[2,3,4].includes(d.metronome.beats)&&[1,2,3,4].includes(d.metronome.subdivision)))&&d.schemaVersion===1&&Array.isArray(d.tasks)&&d.tasks.length<=2000&&d.tasks.every(t=>t&&id(t.id)&&text(t.title,150)&&t.title.trim()&&text(t.detail,1000)&&(t.favorite===undefined||typeof t.favorite==='boolean')&&(t.archived===undefined||typeof t.archived==='boolean')&&(t.tempo===undefined||validTempo(t.tempo))&&(t.noteId===undefined||id(t.noteId))&&(t.category===undefined||['vocal','guitar','theory','general'].includes(t.category)))&&unique(d.tasks.map(t=>t.id))&&Array.isArray(d.notes)&&d.notes.length<=5000&&d.notes.every(n=>n&&id(n.id)&&text(n.song,150)&&n.song.trim()&&text(n.text,10000)&&date(n.date))&&unique(d.notes.map(n=>n.id))&&d.checks&&typeof d.checks==='object'&&!Array.isArray(d.checks)&&Object.entries(d.checks).every(([k,v])=>date(k)&&Array.isArray(v)&&v.every(id)&&unique(v))&&Number.isInteger(d.bpm)&&d.bpm>=30&&d.bpm<=240&&validPattern(d.pattern)&&(d.bestBpm===null||(Number.isInteger(d.bestBpm)&&d.bestBpm>=30&&d.bestBpm<=240))&&['home','vocal','guitar','theory','records'].includes(d.lastPage));
}
let knownRaw=null;
try{knownRaw=localStorage.getItem(KEY);if(knownRaw){const parsed=JSON.parse(knownRaw);if(!valid(parsed))throw Error('invalid');data=parsed}}catch(e){storageOK=false;loadError=true}
const HISS_REMOVAL_BACKUP_KEY='musiclab.before-hiss-removal-0.30.1';
let hissRemovalBackupStatus='none';
if(!loadError&&['hissSettings','hissDraft','hissSessions'].some(k=>Object.hasOwn(data,k))){
 try{if(!localStorage.getItem(HISS_REMOVAL_BACKUP_KEY))localStorage.setItem(HISS_REMOVAL_BACKUP_KEY,knownRaw);hissRemovalBackupStatus='saved'}catch{hissRemovalBackupStatus='failed'}
}
if(!loadError)BreathCheck.recover();
function removedHissBackupView(){return hissRemovalBackupStatus==='none'?'':'<p>마이크 호흡 분석 기능을 제거했어요. 이전 분석 기록은 삭제하지 않고 백업 데이터에 보관해요.</p>'+(hissRemovalBackupStatus==='saved'?'<button id="export-before-hiss-removal">호흡 기능 변경 전 백업 내보내기</button><p class="muted">변경 전 사본도 이 기기에 있어요. 파일로 내보내면 기기 밖에 보관할 수 있어요.</p>':'<p class="warning">변경 전 별도 사본을 만들지 못했어요. 기존 기록은 유지돼요. 백업 내보내기로 파일을 보관해 주세요.</p>')}
function notify(s){$('#notice').textContent=s;$('#notice').style.display='block';clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('#notice').style.display='none',5000)}
function commit(next,{recover=false}={}){
 if(loadError&&!recover){notify('기존 데이터를 보호하기 위해 저장을 멈췄어요. 기록에서 원본을 백업해 주세요.');return false}
 try{
  if(!valid(next))throw Error('invalid');
  const current=localStorage.getItem(KEY);
  if(current!==knownRaw){notify('다른 창에서 기록이 바뀌었어요. 입력을 복사한 뒤 새로고침해 주세요.');return false}
  if(current){let previous=null;try{previous=JSON.parse(current)}catch{}if(valid(previous))localStorage.setItem(PREVIOUS_KEY,current);}
  const encoded=JSON.stringify(next);localStorage.setItem(KEY,encoded);
  knownRaw=encoded;data=next;storageOK=true;loadError=false;$('#save-state').textContent='기기에 저장됨';return true;
 }catch(e){storageOK=false;$('#save-state').textContent='저장 실패';notify('저장하지 못했어요. 입력을 복사하고 저장 공간을 확인해 주세요.');return false}
}
function mutate(change){const next=JSON.parse(JSON.stringify(data));change(next);return commit(next)}
function download(raw,name){const blob=new Blob([raw],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)}
function resolveTheme(preference=data.theme||'system'){return preference==='system'?(typeof window.matchMedia==='function'&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):preference}
function applyTheme(){
 const theme=resolveTheme();document.documentElement?.setAttribute('data-theme',theme);
 const button=$('#theme-toggle');if(button){button.textContent=theme==='dark'?'☀ 라이트':'☾ 다크';button.setAttribute?.('aria-label',theme==='dark'?'밝은 테마로 전환':'어두운 테마로 전환')}
 document.querySelector('meta[name="theme-color"]')?.setAttribute?.('content',theme==='dark'?'#0f1520':'#476be8');
}
function themeControls(){return '<div class="theme-setting"><h3>화면 테마</h3><div class="task-filters" aria-label="화면 테마">'+[['system','기기 설정'],['light','라이트'],['dark','다크']].map(([id,name])=>'<button type="button" data-theme-choice="'+id+'" aria-pressed="'+((data.theme||'system')===id)+'" class="'+((data.theme||'system')===id?'active':'')+'">'+name+'</button>').join('')+'</div><p class="muted">선택한 테마는 이 기기의 기록과 함께 저장돼요.</p></div>'}
const menus=[['home','⌂','홈'],['vocal','♬','보컬'],['guitar','♧','기타'],['theory','◫','이론·청음'],['records','▤','기록']];
const categoryNames={general:'공통',vocal:'보컬',guitar:'기타',theory:'이론·청음'};
let taskFilter='all';
const taskCategory=t=>t.category||'general';

let fretSelection=null;
let guitarMessage='',guitarPlayback=null,savedTaskId=null;
let guitarTab='practice',chordQuery='',chordRoot='all',chordFavoritesOnly=false,selectedChord='C';
let page='home',tab=data.practiceSession?'run':'practice',draftNote={song:'',date:today(),text:''},editNoteId=null,taskOrigin=null;
function navigation(){const html=menus.map(([id,icon,name])=>'<a href="#'+id+'" class="nav-link '+(page===id?'active':'')+'" '+(page===id?'aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+icon+'</span>'+name+'</a>').join('');document.querySelectorAll('nav').forEach(n=>n.innerHTML=html)}
const done=()=>data.checks[today()]||[];

const taskViews={};
function taskView(scope){return taskViews[scope]||(taskViews[scope]={mode:'active',query:''})}
const scopedTasks=(scope,includeArchived=false)=>data.tasks.filter(t=>(includeArchived||!t.archived)&&(scope==='all'||taskCategory(t)===scope));
function visibleTasks(scope){const v=taskView(scope),q=v.query.trim().normalize('NFC').toLocaleLowerCase('ko-KR');return scopedTasks(scope,true).filter(t=>(v.mode==='archived'?!!t.archived:!t.archived)&&(v.mode!=='favorites'||t.favorite)&&(!q||t.title.normalize('NFC').toLocaleLowerCase('ko-KR').includes(q)))}
function taskList(scope='all'){
 const tasks=visibleTasks(scope),view=taskView(scope);
 if(!tasks.length)return '<div class="empty"><b>'+(view.query.trim()?'이름이 일치하는 연습이 없어요.':view.mode==='archived'?'보관한 연습이 없어요.':view.mode==='favorites'?'즐겨찾기한 연습이 없어요.':'등록된 연습이 없어요.')+'</b><br>'+(view.mode==='archived'?'보관한 항목은 수정에서 복원할 수 있어요.':'검색·목록 조건을 바꾸거나 새 연습을 추가해 보세요.')+'</div>';
 return tasks.map((t,i)=>'<div class="task '+(t.id===savedTaskId?'task-saved':'')+'">'+(!t.archived?'<input type="checkbox" id="t-'+escapeHTML(t.id)+'" data-check="'+escapeHTML(t.id)+'" '+(done().includes(t.id)?'checked':'')+'>':'<span class="archived-mark" aria-hidden="true">▣</span>')+'<label '+(!t.archived?'for="t-'+escapeHTML(t.id)+'"':'')+' class="'+(!t.archived&&done().includes(t.id)?'done':'')+'"><span class="category-tag">'+categoryNames[taskCategory(t)]+'</span>'+(t.favorite?'<span class="task-favorite-mark" aria-label="즐겨찾기">★ </span>':'')+escapeHTML(t.title)+(t.detail?'<small class="task-detail-preview">'+escapeHTML(t.detail)+'</small>':'')+(t.archived?'<small>보관 중 · 수정에서 보관 체크를 해제하면 복원돼요.</small>':'')+(t.noteId?'<small class="source-tag">레슨 노트 연결됨</small>':'')+'</label><button type="button" class="ghost" data-edit-task="'+escapeHTML(t.id)+'" aria-label="'+escapeHTML(t.title)+' 수정">'+(t.archived?'수정·복원':'수정')+'</button>'+(!t.archived?'<button type="button" class="ghost" data-up-task="'+escapeHTML(t.id)+'" data-scope="'+scope+'" '+(i===0?'disabled':'')+' aria-label="'+escapeHTML(t.title)+' 위로 이동">↑</button>':'')+'</div>').join('');
}
function taskResults(scope){const tasks=visibleTasks(scope),count=tasks.filter(t=>!t.archived&&done().includes(t.id)).length;return '<p class="muted" role="status">표시된 연습 '+tasks.length+'개'+(taskView(scope).mode==='archived'?' · 지난 기록은 유지돼요.':' · 오늘 완료 '+count+'개')+'</p>'+taskList(scope)}
function taskPanel(scope='all'){
 const selected=scope==='all'?taskFilter:scope,view=taskView(selected);
 const title=scope==='all'?'오늘의 연습':categoryNames[scope]+' 연습';
 const filters=scope==='all'?'<div class="task-filters" aria-label="연습 분야">'+[['all','전체'],...Object.entries(categoryNames)].map(([id,name])=>'<button type="button" data-filter="'+id+'" aria-pressed="'+(taskFilter===id)+'" class="'+(taskFilter===id?'active':'')+'">'+name+'</button>').join('')+'</div>':'';
 return '<section class="panel"><div class="panel-head"><h2>'+title+'</h2><button type="button" data-add-task data-category="'+(selected==='all'?'general':selected)+'">＋ 연습 추가</button></div><div class="task-editor-slot" data-task-editor-slot></div>'+filters+'<div class="task-library-controls"><label class="field">이름 검색<input type="search" maxlength="150" data-task-search="'+selected+'" value="'+escapeHTML(view.query)+'" placeholder="연습 이름으로 찾기"></label><label class="field">목록<select data-task-view="'+selected+'">'+[['active','내 연습'],['favorites','즐겨찾기'],['archived','보관함']].map(([id,name])=>'<option value="'+id+'" '+(view.mode===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label></div><p class="task-library-hint muted">수정에서 즐겨찾기와 보관 여부를 정할 수 있어요.</p><button type="button" class="session-launch" data-session-open>선택해서 연습 진행 →</button><div id="task-results" data-task-results="'+selected+'">'+taskResults(selected)+'</div>'+(scope!=='all'?'<a class="all-practice" href="#home">전체 연습 관리 →</a>':'')+'</section>';
}
function tool(href,icon,title,desc){return '<a class="tool" href="'+href+'"><span class="tool-icon" aria-hidden="true">'+icon+'</span><b>'+title+'</b><span>'+desc+'</span></a>'}
function home(){return '<section class="hero"><div><span class="eyebrow blue">YOUR DAILY PRACTICE</span><h2>오늘도 나만의 속도로,<br>음악에 한 걸음 더.</h2><p>작은 연습이 모여 내일의 소리가 됩니다.</p><button class="primary" data-go="vocal">보컬 살펴보기 →</button></div><div class="hero-art" aria-hidden="true">♫</div></section><div class="grid"><div>'+taskPanel()+'</div><div><section class="panel"><h2>빠른 시작</h2><p>자주 사용하는 연습 도구</p><div class="tool-grid">'+tool('#guitar','↗','크로매틱','패턴과 속도 기록')+tool('#vocal-notes','✎','레슨 노트','피드백 정리')+'</div></section><section class="panel"><span class="eyebrow">MY NOTES</span><h2 style="margin-top:12px">쌓여가는 연습의 흔적</h2><div class="metric">'+data.notes.length+'<span class="muted"> 개의 레슨 노트</span></div><p>기록은 이 기기에 보관돼요.<br>중요한 기록은 파일로 백업해 주세요.</p><a class="button-link" href="#records">기록과 백업 보기</a></section></div></div>'}
function vocal(){return '<div class="tabs">'+[['practice','내 연습'],['run','연습 진행'],['notes','곡·레슨'],['science','보컬 과학']].map(([id,n])=>'<button data-tab="'+id+'" class="'+(tab===id?'active':'')+'">'+n+'</button>').join('')+'</div>'+(tab==='practice'?BreathCheck.entry()+(breathOpen?'':taskPanel('vocal')):tab==='run'?PracticeSession.render():tab==='notes'?'<div class="grid"><section class="panel"><h2>'+(editNoteId?'레슨 노트 수정':'레슨 노트 작성')+'</h2><p>곡별 피드백과 다음에 연습할 부분을 적어보세요.</p><form id="note-form" class="form"><label class="field">곡 이름<input name="song" value="'+escapeHTML(draftNote.song)+'" required maxlength="150" placeholder="예: 먼지가 되어"></label><label class="field">레슨 날짜<input name="date" type="date" required value="'+escapeHTML(draftNote.date)+'"></label><label class="field">피드백<textarea name="text" required maxlength="10000" placeholder="배운 내용과 확인할 부분을 적어주세요.">'+escapeHTML(draftNote.text)+'</textarea></label><div class="actions"><button class="primary">'+(editNoteId?'수정 저장':'노트 저장')+'</button>'+(editNoteId?'<button type="button" id="cancel-note-edit">수정 취소</button>':'')+'</div><small class="muted">저장 전 입력은 이 창 안에서만 유지돼요.</small></form></section><section class="panel"><h2>내 레슨 노트</h2>'+(data.notes.length?data.notes.slice().reverse().map(n=>'<article class="note"><div class="note-head"><h3>'+escapeHTML(n.song)+'</h3><button class="ghost" data-edit-note="'+escapeHTML(n.id)+'">수정</button><button class="ghost" data-delete-note="'+escapeHTML(n.id)+'" aria-label="노트 삭제">×</button></div><small class="muted">'+escapeHTML(n.date)+'</small><p>'+escapeHTML(n.text)+'</p><button data-note-task="'+escapeHTML(n.id)+'">관련 연습 만들기</button></article>').join(''):'<div class="empty">첫 레슨 노트를 남겨보세요.</div>')+'</section></div>':VocalScience.render())}
function guitar(){return '<div class="tabs" aria-label="기타 도구">'+[['practice','연습·크로매틱'],['chords','코드 사전'],['fretboard','지판·스케일']].map(([id,name])=>'<button type="button" data-guitar-tab="'+id+'" class="'+(guitarTab===id?'active':'')+'">'+name+'</button>').join('')+'</div>'+(guitarTab==='chords'?chordDictionary():guitarTab==='fretboard'?fretboardView():guitarPractice())}
function displayNote(note){return note.replace('#','♯').replace('b','♭')}
function filteredChords(){
 const query=chordQuery.trim().replace(/M7/g,'maj7').replace(/Δ7/g,'maj7').toLowerCase().replace(/♯/g,'#').replace(/♭/g,'b');
 return ChordLibrary.chords.filter(c=>(chordRoot==='all'||c.root===chordRoot)&&(!chordFavoritesOnly||(data.favoriteChords||[]).includes(c.id))&&(!query||c.id.toLowerCase().includes(query)||ChordLibrary.types[c.type].label.includes(query)));
}
function chordResults(){
 const list=filteredChords();return '<p class="muted">'+list.length+'개 코드</p>'+(list.length?'<div class="chord-results">'+list.map(c=>'<button type="button" data-chord="'+c.id+'" aria-pressed="'+(c.id===selectedChord)+'" class="'+(c.id===selectedChord?'active':'')+'">'+c.id+((data.favoriteChords||[]).includes(c.id)?'<span aria-label="즐겨찾기"> ★</span>':'')+'</button>').join('')+'</div>':'<div class="empty">조건에 맞는 코드가 없어요.<br>검색어나 루트 필터를 바꿔보세요.</div>');
}
function chordDictionary(){
 const c=ChordLibrary.chords.find(c=>c.id===selectedChord)||ChordLibrary.chords[0],type=ChordLibrary.types[c.type],favorite=(data.favoriteChords||[]).includes(c.id);
 return '<p class="muted section-intro">표준 튜닝 E–A–D–G–B–E · 기본 31개 운지 · 소리 재생 없음</p><div class="chord-layout"><section class="panel chord-picker"><h2>코드 찾기</h2><label class="field" for="chord-search">코드 이름·종류<input type="text" id="chord-search" autocomplete="off" value="'+escapeHTML(chordQuery)+'" placeholder="예: Am7, CM7, 마이너"></label><div class="task-filters chord-roots" aria-label="루트 필터">'+['all','C','D','E','F','G','A','B'].map(root=>'<button type="button" data-chord-root="'+root+'" aria-pressed="'+(chordRoot===root)+'" class="'+(chordRoot===root?'active':'')+'">'+(root==='all'?'전체':root)+'</button>').join('')+'</div><button type="button" id="chord-favorites-only" aria-pressed="'+chordFavoritesOnly+'" class="'+(chordFavoritesOnly?'primary':'')+'">★ 즐겨찾기 '+(data.favoriteChords||[]).length+'</button><div id="chord-results">'+chordResults()+'</div><p class="muted">일부 루트와 기본 운지부터 제공해요. 같은 코드의 다른 운지는 추후 추가할 예정이에요.</p></section><section class="panel chord-detail"><div class="panel-head"><div><span class="eyebrow blue">SELECTED CHORD</span><h2 class="chord-name">'+c.id+'</h2><span class="muted">'+type.label+(c.type==='maj7'?' · '+c.root+'M7로도 표기':'')+'</span></div><button type="button" id="chord-star" aria-pressed="'+favorite+'" aria-label="'+c.id+' 즐겨찾기 '+(favorite?'해제':'추가')+'">'+(favorite?'★ 저장됨':'☆ 즐겨찾기')+'</button></div><div class="chord-summary"><div>'+ChordLibrary.diagram(c)+'<p class="diagram-legend">× 연주하지 않음 · ○ 개방현<br>원 안 숫자: 손가락 · 긴 선: 바레<br>1 검지 · 2 중지 · 3 약지 · 4 새끼</p></div><div><h3>구성음과 도수</h3><div class="chord-notes">'+c.notes.map((note,i)=>'<div class="'+(i===0?'root-note':'')+'"><b>'+displayNote(note)+'</b><span>'+type.degrees[i]+(i===0?' · 루트':'')+'</span></div>').join('')+'</div><p>'+type.explanation+'</p><p class="muted">그림은 왼쪽이 굵은 6번 줄, 오른쪽이 가는 1번 줄이에요. 파란 음은 루트예요. 같은 음이 여러 줄에 나올 수 있어요.</p><button type="button" id="chord-to-practice">이 코드 연습 만들기</button></div></div><details class="chord-string-details"><summary>줄별 프렛·음·도수 보기</summary><div class="table-scroll"><table><thead><tr><th scope="col">줄</th><th scope="col">개방현</th><th scope="col">프렛</th><th scope="col">실제 음</th><th scope="col">도수</th></tr></thead><tbody>'+ChordLibrary.strings(c).map(s=>'<tr><th scope="row">'+s.string+'번</th><td>'+s.open+'</td><td>'+(s.fret<0?'×':s.fret===0?'개방':s.fret)+'</td><td>'+(s.note?displayNote(s.note):'—')+'</td><td>'+(s.degree||'—')+'</td></tr>').join('')+'</tbody></table></div></details></section></div>';
}
function fretboardSettings(){return data.fretboard||{root:0,scale:'major',display:'notes',range:'full'}}
function fretboardSelection(){
 if(!fretSelection)return '<p class="muted">지판의 위치를 누르면 줄·프렛·음·도수를 확인할 수 있어요.</p>';
 const p=FretboardTheory.position(fretSelection.string,fretSelection.fret,fretboardSettings());
 return '<div class="fret-selection"><b>'+p.string+'번 줄 · '+(p.fret===0?'개방현':p.fret+'프렛')+'</b><span>'+displayNote(p.note)+' · '+(p.degree?p.degree+'도':'선택한 스케일 밖의 음')+'</span></div>';
}
function fretOptions(name,s){
 return name==='root'?Array.from({length:12},(_,pc)=>[String(pc),displayNote(FretboardTheory.rootName(pc,s.scale))]):name==='scale'?Object.entries(FretboardTheory.scales).map(([id,v])=>[id,v.label]):name==='display'?[['notes','음 이름'],['degrees','도수']]:name==='range'?Object.entries(FretboardTheory.ranges).map(([id,v])=>[id,v.label]):[];
}
const CHROMATIC_PATTERNS=Array.from({length:4444-1111+1},(_,i)=>String(1111+i)).filter(validPattern);
const BPM_OPTIONS=Array.from({length:211},(_,i)=>[String(i+30),String(i+30)]);
function wheelOptions(name){
 if(name.endsWith('-bpm'))return BPM_OPTIONS;
 if(name==='metro-beats')return [['2','2/4'],['3','3/4'],['4','4/4']];
 if(name==='metro-subdivision'||name==='guitar-subdivision')return [['1','1개 · 4분'],['2','2개 · 8분'],['3','3개 · 셋잇단'],['4','4개 · 16분']];
 if(name==='guitar-pattern')return CHROMATIC_PATTERNS.map(p=>[p,p]);
 return fretOptions(name,fretboardSettings());
}
function wheelValue(name){
 if(name.startsWith('metro-'))return (data.metronome||{bpm:80,beats:4,subdivision:1})[name.slice(6)];
 if(name==='guitar-bpm')return data.bpm;
 if(name==='guitar-pattern')return data.pattern;
 if(name==='guitar-subdivision')return guitarSettings().subdivision;
 return fretboardSettings()[name];
}
function applyWheelSetting(name,value){
 if(name.startsWith('metro-')){const detail={field:name.slice(6),value:Number(value),accepted:false};document.dispatchEvent(new CustomEvent('musiclab:metrosetting',{detail}));return detail.accepted}
 if(name.startsWith('guitar-')){
  if(!wheelOptions(name).some(([id])=>id===String(value)))return false;
  const previousPattern=data.pattern,hasTempo=name==='guitar-pattern'&&Object.hasOwn(data.guitarTempos||{},value);
  if(!mutate(d=>{d.guitarSettings=guitarSettings();d.guitarTempos??={};d.guitarTempos[previousPattern]=data.bpm;if(name==='guitar-bpm')d.bpm=Number(value);else if(name==='guitar-pattern'){d.pattern=value;d.bpm=d.guitarTempos[value]??data.bpm}else if(name==='guitar-subdivision')d.guitarSettings.subdivision=Number(value);d.guitarTempos[d.pattern]=d.bpm;d.metronome={bpm:d.bpm,beats:4,subdivision:d.guitarSettings.subdivision}})){
   guitarMessage='저장 실패 · 이전 설정을 유지했어요.';const status=$('#guitar-save-state');if(status)status.textContent=guitarMessage;return false;
  }
  guitarMessage=(hasTempo?'마지막 BPM 불러옴 · ':name==='guitar-pattern'?'처음 선택 · 현재 BPM으로 저장 · ':'저장됨 · ')+data.pattern+' · '+data.bpm+' BPM';
  document.dispatchEvent?.(new CustomEvent('musiclab:guitar-setting',{detail:{bpm:data.bpm,beats:4,subdivision:guitarSettings().subdivision}}));
  render();document.querySelector('[data-fret-wheel="'+name+'"]')?.focus({preventScroll:true});return true;
 }
 return changeFretSetting(name,value);
}
function fretChoice(name,label,options,value){
 const index=Math.max(0,options.findIndex(([id])=>id===value)),selected=options[index][1],numeric=name.endsWith('-bpm'),help=name.startsWith('metro-')?'metro-wheel-help':name.startsWith('guitar-')?'guitar-wheel-help':'fret-wheel-help';
 return '<div class="compact-choice wheel-control '+(numeric?'wheel-tempo':'')+'" role="spinbutton" tabindex="0" data-fret-wheel="'+name+'" data-wheel-step="'+(numeric?6:28)+'" data-wheel-numeric="'+numeric+'" aria-label="'+label+'" aria-valuemin="'+(numeric?30:1)+'" aria-valuemax="'+(numeric?240:options.length)+'" aria-valuenow="'+(numeric?selected:index+1)+'" aria-valuetext="'+selected+'" aria-describedby="'+help+'"><span>'+label+'</span><small class="wheel-neighbor before" data-wheel-before>'+((options[index-1]||[])[1]||'처음')+'</small><b data-wheel-value>'+selected+'</b><small class="wheel-neighbor after" data-wheel-after>'+((options[index+1]||[])[1]||'마지막')+'</small><i aria-hidden="true">↕</i></div>';
}
function changeFretSetting(name,value){
 const current=fretboardSettings(),next={...current,[name]:name==='root'?Number(value):value};
 if(!FretboardTheory.valid(next))return false;
 const positions=[...document.querySelectorAll('.choice-scroll')].map(node=>({name:node.dataset.choiceScroll,left:node.scrollLeft}));
 const boardLeft=$('.fret-scroll')?.scrollLeft||0;
 if(!mutate(d=>{d.fretboard=next}))return false;
 const range=FretboardTheory.ranges[next.range];if(fretSelection&&(fretSelection.fret<range.from||fretSelection.fret>range.to))fretSelection=null;
 render();
 document.querySelectorAll('.choice-scroll').forEach(node=>{node.scrollLeft=positions.find(p=>p.name===node.dataset.choiceScroll)?.left||0});
 if(name!=='range'&&$('.fret-scroll'))$('.fret-scroll').scrollLeft=boardLeft;
 document.querySelector('[data-fret-wheel="'+name+'"]')?.focus({preventScroll:true});
 return true;
}
function fretboardView(){
 const s=fretboardSettings(),spec=FretboardTheory.scales[s.scale],range=FretboardTheory.ranges[s.range],notes=FretboardTheory.scale(s.root,s.scale),frets=Array.from({length:range.to-range.from+1},(_,i)=>range.from+i),root=FretboardTheory.rootName(s.root,s.scale),selected=(string,fret)=>fretSelection?.string===string&&fretSelection?.fret===fret;
 let board='<div class="fret-scroll" tabindex="0" role="region" aria-label="가로로 스크롤하는 기타 지판"><div class="fretboard" style="--fret-count:'+frets.length+'"><div class="fret-row fret-numbers"><div class="string-label">프렛</div>'+frets.map(n=>'<div data-fret-label="'+n+'">'+n+(n===0?'<small>개방</small>':[3,5,7,9,12,15,17,19,21,24].includes(n)?'<small>'+(n===12||n===24?'••':'•')+'</small>':'')+'</div>').join('')+'</div>';
 for(let string=1;string<=6;string++){
  board+='<div class="fret-row" data-row-string="'+string+'"><div class="string-label">'+string+'줄 <b>'+({1:'E',2:'B',3:'G',4:'D',5:'A',6:'E'}[string])+'</b></div>';
  board+=frets.map(fret=>{const p=FretboardTheory.position(string,fret,s),label=p.inScale?(s.display==='notes'?displayNote(p.note):p.degree):selected(string,fret)?displayNote(p.note):'';return '<div class="fret-cell '+(fret===0?'open-string':'')+'" style="--string-width:'+([1,1.15,1.35,1.65,1.95,2.2][string-1])+'px">'+(([3,5,7,9,15,17,19,21].includes(fret)&&string===3)||([12,24].includes(fret)&&[2,4].includes(string))?'<span class="fret-inlay" aria-hidden="true"></span>':'')+'<button type="button" data-fret="'+fret+'" data-string="'+string+'" aria-pressed="'+selected(string,fret)+'" aria-label="'+string+'번 줄 '+(fret===0?'개방현':fret+'프렛')+' '+displayNote(p.note)+(p.degree?' '+p.degree+'도':' 스케일 밖')+'" class="fret-note '+(p.inScale?'in-scale':'outside-scale')+' '+(p.degree==='1'?'root-fret':'')+' '+(selected(string,fret)?'selected':'')+'">'+label+'</button></div>'}).join('');
  board+='</div>';
 }
 board+='</div></div>';
 return '<section class="panel"><div class="panel-head"><div><span class="eyebrow blue">FRETBOARD EXPLORER</span><h2 style="margin-top:9px">지판·스케일</h2></div><span class="badge">표준 튜닝</span></div><p>위쪽은 가는 1번 줄, 아래쪽은 굵은 6번 줄이에요. 가로로 밀어서 다른 프렛을 확인하세요.</p><div class="fret-choice-controls">'+fretChoice('root','키',Array.from({length:12},(_,pc)=>[String(pc),displayNote(FretboardTheory.rootName(pc,s.scale))]),String(s.root))+fretChoice('scale','스케일',Object.entries(FretboardTheory.scales).map(([id,scale])=>[id,scale.label]),s.scale)+fretChoice('display','표시',[['notes','음 이름'],['degrees','도수']],s.display)+fretChoice('range','프렛 범위',Object.entries(FretboardTheory.ranges).map(([id,r])=>[id,r.label]),s.range)+'</div><p id="fret-wheel-help" class="wheel-help" role="status">꾹 누른 뒤 위아래로 끌기 · 클릭 후 마우스 휠 · 방향키로 변경</p><p class="fret-legend"><span class="legend-root"></span> 으뜸음·1도 <span class="legend-scale"></span> 나머지 스케일 음 · 빈칸도 눌러볼 수 있어요.</p><div class="fret-jumps">'+[...new Set([range.from,12,range.to])].filter(n=>n>=range.from&&n<=range.to).map(n=>'<button type="button" data-jump-fret="'+n+'">'+(n===0?'처음으로':n+'프렛으로')+'</button>').join('')+'</div>'+board+'<div id="fret-selection" aria-live="polite">'+fretboardSelection()+'</div></section><section class="panel"><div class="panel-head"><h2>'+displayNote(root)+' '+spec.label+'</h2><button type="button" id="scale-to-practice">이 스케일 연습 만들기</button></div><div class="scale-note-list">'+notes.map(n=>'<div class="'+(n.degree==='1'?'root-note':'')+'"><b>'+displayNote(n.note)+'</b><span>'+n.degree+'</span></div>').join('')+'</div><p>'+spec.explanation+'</p><p class="muted">도수는 같은 으뜸음의 메이저 기준이에요. 조성에 맞춰 음 이름을 적기 때문에 E♯·C♭ 같은 표기도 나올 수 있어요. E♯는 F, C♭는 B와 같은 높이예요. 현재는 운지 번호와 1~5 포지션 구분을 제공하지 않아요.</p></section>';
}
function guitarPractice(){
 const g=guitarSettings(),best=data.guitarBests?.[data.pattern+':'+g.subdivision],rhythm={1:'4분음표',2:'8분음표',3:'셋잇단음표',4:'16분음표'};
 return '<section class="panel chromatic-panel"><div class="panel-head"><h2>크로매틱 연습</h2><span class="badge">24패턴</span></div><div class="guitar-wheel-settings">'+fretChoice('guitar-pattern','운지 패턴',wheelOptions('guitar-pattern'),data.pattern)+fretChoice('guitar-bpm','속도 BPM',wheelOptions('guitar-bpm'),String(data.bpm))+fretChoice('guitar-subdivision','한 박에 연주할 음',wheelOptions('guitar-subdivision'),String(g.subdivision))+'</div><p id="guitar-save-state" class="guitar-save-state" role="status">'+escapeHTML(guitarMessage||'자동 저장 · '+data.pattern+' · '+data.bpm+' BPM')+'</p><div class="chromatic-actions"><button type="button" class="primary" id="guitar-play" aria-pressed="'+!!guitarPlayback+'">'+(guitarPlayback?'메트로놈 정지':'메트로놈 시작')+'</button><button type="button" id="guitar-metro">소리·표시 설정</button></div><p id="guitar-play-state" class="muted" role="status">'+(guitarPlayback?guitarPlayback.bpm+' BPM 재생 중':'준비되면 직접 시작해요.')+'</p><div class="chromatic-records"><div><span>마지막 사용</span><b>'+data.bpm+' BPM</b></div><div><span>이 패턴 · '+rhythm[g.subdivision]+' 최고</span><b>'+(best?best+' BPM':'기록 없음')+'</b></div><button type="button" id="save-best">최고 기록 저장</button></div><details class="guitar-guide"><summary>사용 방법·기타 도구</summary><p id="guitar-wheel-help" class="wheel-help">꾹 누른 뒤 위아래로 끌기 · 클릭 후 휠 · 방향키로 변경</p><p>패턴을 바꾸면 그 패턴의 마지막 BPM을 불러와요. 처음 고르는 패턴은 현재 BPM을 유지해요. BPM과 패턴은 자동 저장돼요.</p><p>최고 기록은 직접 저장하며 패턴·한 박의 음 개수별로 보관해요. 마지막 BPM과 구별돼요. 기존 전체 최고: '+(data.bestBpm===null?'기록 없음':data.bestBpm+' BPM')+'</p><p>1 검지 · 2 중지 · 3 약지 · 4 새끼손가락<br>1~12프렛 왕복 · 1·2·3·4로 시작하는 24가지 순열</p><div class="actions"><button type="button" data-guitar-tab="chords">코드 사전 열기 →</button><button type="button" data-guitar-tab="fretboard">지판·스케일 열기 →</button></div></details></section>'+taskPanel('guitar');
}
function placeTaskEditor(){const target=document.querySelector('[data-task-editor-slot]')||$('#task-editor-home');target?.append?.($('#task-editor'))}
function syncGuitarPlayback(){const button=$('#guitar-play');if(button){button.textContent=guitarPlayback?'메트로놈 정지':'메트로놈 시작';button.setAttribute?.('aria-pressed',String(!!guitarPlayback))}const status=$('#guitar-play-state');if(status)status.textContent=guitarPlayback?guitarPlayback.bpm+' BPM 재생 중':'준비되면 직접 시작해요.'}
document.addEventListener('musiclab:metrorun',e=>{guitarPlayback=e.detail?.playing&&validTempo(e.detail.tempo)?e.detail.tempo:null;syncGuitarPlayback()});

function readGuitarForm(){const g=guitarSettings(),bpm=data.bpm,pattern=data.pattern;if(!validGuitarSettings(g)||!Number.isInteger(bpm)||bpm<30||bpm>240||!validPattern(pattern))return null;return {g,bpm,pattern}}
function saveGuitar(best=false){
 const selected=readGuitarForm();if(!selected)return false;
 const {g,bpm,pattern}=selected;
 if(!mutate(d=>{d.guitarSettings=g;d.bpm=bpm;d.pattern=pattern;d.guitarTempos??={};d.guitarTempos[pattern]=bpm;if(best){d.guitarBests??={};const key=pattern+':'+g.subdivision;d.guitarBests[key]=Math.max(d.guitarBests[key]||0,bpm);d.bestBpm=Math.max(d.bestBpm||0,bpm)}}))return false;
 guitarMessage='저장됨 · '+pattern+' · '+bpm+' BPM';render();notify(best?pattern+' · 한 박 '+g.subdivision+'개 · '+bpm+' BPM 성공 기록을 저장했어요.':'연습 설정을 저장했어요.');return true;
}
function theory(){return taskPanel('theory')+'<section class="panel reading"><span class="badge">콘텐츠 준비 중</span><h2 style="margin-top:18px">이해하고, 확인하고, 들어보기</h2><p>화성학 설명과 건반·지판을 연결하고, 학습 범위에 맞는 문제로 복습할 수 있도록 만들 예정이에요.</p>'+['음과 음정','스케일과 조성','3화음과 7화음','다이아토닉과 코드의 기능','피아노 건반','음정·코드 청음'].map(n=>'<div class="list-row"><span>'+n+'</span><span class="muted">준비 중</span></div>').join('')+'<p>정확한 음높이와 사용 권한이 확인된 음원을 준비한 뒤 청음을 제공할게요.</p></section>'}
function records(){return BreathCheck.history()+'<div class="grid"><div>'+PracticeSession.history(true)+'</div><div><section class="panel"><h2>백업과 복원</h2>'+removedHissBackupView()+'<p>폰과 패드의 기록은 자동으로 공유되지 않아요. 백업 파일로 옮길 수 있어요.</p><div class="actions"><button class="primary" id="export">백업 내보내기</button></div><label class="field" style="margin-top:22px">백업 불러오기<input id="import" type="file" accept=".json,application/json"></label><p>불러오기는 현재 기록을 교체해요. 먼저 파일로 백업해 주세요. 정상 저장 직전 상태도 기기에 한 번 보관돼요.</p><button id="restore-previous">직전 저장으로 되돌리기</button><p class="muted">직전 사본도 같은 기기에 있어요. 기기 밖 백업을 대신하지 않아요.</p>'+(loadError?'<p class="warning">기존 저장 데이터를 읽지 못했어요. 원본을 백업한 뒤 정상 백업 파일을 불러와 주세요.</p>':'')+'</section><section class="panel"><h2>앱 정보</h2>'+themeControls()+'<div class="list-row"><span>현재 버전</span><b>'+VERSION+'</b></div><div class="list-row"><span>저장 위치</span><span>이 기기의 브라우저</span></div><button id="check-update" style="margin-top:16px">업데이트 확인</button><p class="privacy-note">개인 기록을 서버로 전송하지 않아요. 이 기기를 함께 쓰는 사람은 기록을 볼 수 있어요.</p><p>앱 업데이트는 기록을 초기화하지 않아요. 사이트 데이터 삭제 시 기록이 지워질 수 있어요.</p></section></div></div>'}
function render(){$('#task-editor-home').append?.($('#task-editor'));applyTheme();page=location.hash.slice(1)||'home';if(page==='vocal-notes'){page='vocal';tab='notes';history.replaceState(null,'','#vocal')}if(page==='guitar-chords'){page='guitar';guitarTab='chords';history.replaceState(null,'','#guitar')}if(!menus.some(x=>x[0]===page))page='home';if(page!=='vocal'||tab!=='practice'){BreathCheck.interrupt('navigation',false);breathOpen=false}navigation();$('#date').textContent=new Date().toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'long'});$('#title').textContent={home:'연습 관리',vocal:'보컬',guitar:'기타',theory:'이론·청음',records:'기록과 설정'}[page];$('#save-state').textContent=storageOK?'기기에 저장':'저장 확인 필요';$('#content').innerHTML=({home,vocal,guitar,theory,records}[page])();placeTaskEditor()}
let idCounter=0;
function newId(){return typeof globalThis.crypto?.randomUUID==='function'?globalThis.crypto.randomUUID():'item-'+Date.now().toString(36)+'-'+(++idCounter).toString(36)+'-'+Math.random().toString(36).slice(2,9)}
function taskError(message){$('#task-error').textContent=message;$('#task-error').hidden=false}
function taskNoteOptions(origin){return '<option value="">연결 안 함</option>'+data.notes.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(n=>'<option value="'+escapeHTML(n.id)+'">'+escapeHTML(n.date+' · '+n.song)+'</option>').join('')+(origin&&!data.notes.some(n=>n.id===origin)?'<option value="'+escapeHTML(origin)+'">삭제된 노트 · 연결 해제 가능</option>':'')}
function taskNotePreview(){const id=$('#task-note').value,n=data.notes.find(n=>n.id===id);$('#task-note-preview').innerHTML=n?'<details><summary>연결할 피드백 미리 보기</summary><p class="lesson-feedback">'+escapeHTML(n.text)+'</p></details>':id?'<p class="muted">이 노트는 삭제됐어요. 다른 노트를 선택하거나 연결을 해제할 수 있어요.</p>':''}
function openTask(task=null,note=null,category='general'){
 if(!$('#task-editor').hidden&&$('#task-form').dataset.dirty==='true'&&!confirm('작성 중인 내용을 바꾸고 다른 연습을 열까요?'))return false;
 taskOrigin=note?.id||task?.noteId||null;
 const editor=$('#task-editor'),form=$('#task-form');form.reset();delete form.dataset.dirty;
 $('#task-id').value=task?.id||'';$('#task-title').value=task?.title||'';$('#task-detail').value=task?.detail||(note?'곡: '+note.song:'');$('#task-category').value=task?taskCategory(task):note?'vocal':category;
 const tempo=task?.tempo||{bpm:80,beats:4,subdivision:1};$('#task-tempo-enabled').checked=!!task?.tempo;$('#task-tempo-bpm').value=String(tempo.bpm);$('#task-tempo-beats').value=String(tempo.beats);$('#task-tempo-subdivision').value=String(tempo.subdivision);for(const name of ['bpm','beats','subdivision'])$('#task-tempo-'+name).disabled=!task?.tempo;
 $('#task-note').innerHTML=taskNoteOptions(taskOrigin);$('#task-note').value=taskOrigin||'';taskNotePreview();
 $('#task-favorite').checked=!!task?.favorite;$('#task-archived').checked=!!task?.archived;
 $('#task-details').open=!!(task&&(task.detail||task.tempo||task.noteId||task.favorite||task.archived));$('#task-kind-hint').textContent=categoryNames[$('#task-category').value]+' 연습 · 이름만 입력해도 저장할 수 있어요.';placeTaskEditor();
 $('#task-editor-title').textContent=task?'연습 수정':'새 연습';$('#remove-task').hidden=!task;$('#task-error').hidden=true;editor.hidden=false;editor.scrollIntoView({behavior:'smooth',block:'start'});$('#task-title').focus();return true;
}
function closeTask(){const form=$('#task-form');if(form.dataset.dirty==='true'&&!confirm('입력 중인 내용을 닫을까요?'))return;delete form.dataset.dirty;$('#task-editor').hidden=true}
document.addEventListener('invalid',e=>{if(e.target.closest?.('#task-details'))$('#task-details').open=true},true);
function saveTask(){
 const form=$('#task-form');$('#task-error').hidden=true;
 if(!form.reportValidity())return;
 try{
  const title=$('#task-title').value.trim(),detail=$('#task-detail').value.trim(),category=$('#task-category').value;
  if(!title){taskError('연습 이름을 입력해 주세요.');$('#task-title').focus();return}
  if(!Object.prototype.hasOwnProperty.call(categoryNames,category)){taskError('연습 분야를 선택해 주세요.');return}
  const id=$('#task-id').value||newId(),task={id,title,detail,category,favorite:!!$('#task-favorite').checked,archived:!!$('#task-archived').checked};if($('#task-tempo-enabled').checked){const tempo={bpm:Number($('#task-tempo-bpm').value),beats:Number($('#task-tempo-beats').value),subdivision:Number($('#task-tempo-subdivision').value)};if(!validTempo(tempo)){taskError('메트로놈 속도는 30~240 BPM, 박자와 세분박을 확인해 주세요.');return}task.tempo=tempo}const noteId=$('#task-note').value;if(noteId&&!data.notes.some(n=>n.id===noteId)&&noteId!==taskOrigin){taskError('연결할 레슨 노트를 다시 선택해 주세요.');return}if(noteId)task.noteId=noteId;
  if(!mutate(d=>{const i=d.tasks.findIndex(t=>t.id===id);if(i>=0)d.tasks[i]=task;else d.tasks.push(task)})){taskError('저장하지 못했어요. 입력은 남아 있어요. 화면의 저장 안내를 확인해 주세요.');return}
  delete form.dataset.dirty;$('#task-editor').hidden=true;
  const view=taskView(category);view.query='';view.mode=task.archived?'archived':view.mode==='favorites'&&task.favorite?'favorites':'active';const all=taskView('all');all.query='';all.mode=task.archived?'archived':'active';
  if(page==='home'&&taskFilter!=='all')taskFilter=category;
  savedTaskId=id;
  if(page!=='home'){const destination=category==='general'?'home':category;if(destination==='vocal'){tab='practice';breathOpen=false}if(destination==='guitar')guitarTab='practice';if(page!==destination)location.hash='#'+destination}
  render();const savedButton=document.querySelector('[data-edit-task="'+id+'"]');savedButton?.closest?.('.task')?.scrollIntoView({behavior:'smooth',block:'center'});savedButton?.focus?.({preventScroll:true});notify('연습을 저장했어요.');
 }catch(error){taskError('저장 중 오류가 발생했어요. 입력은 유지돼요. 기록 화면에서 앱 버전을 확인해 알려주세요.')}
}
function resetNote(){draftNote={song:'',date:today(),text:''};editNoteId=null}
function noteDirty(){return draftNote.song.trim()||draftNote.text.trim()}
let updateRegistration=null;
async function waitForUpdate(reg){
 if(reg.waiting)return reg.waiting;
 const worker=reg.installing;if(!worker)return null;
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('update timeout')),20000);
  const check=()=>{if(worker.state==='installed'||worker.state==='activated'){clearTimeout(timer);resolve()}else if(worker.state==='redundant'){clearTimeout(timer);reject(Error('update failed'))}};
  worker.addEventListener('statechange',check);check();
 });
 return reg.waiting;
}
async function applyUpdate(){
 if(!navigator.onLine){notify('인터넷 연결 후 다시 확인해 주세요.');return}
 const button=$('#check-update');if(button){button.disabled=true;button.textContent='새 버전 확인 중…'}
 try{
  if(updateRegistration)await updateRegistration.update();
  const r=await fetch('./version.json?check='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error();const v=await r.json();
  if(v.version===VERSION&&!updateRegistration?.waiting){notify('최신 버전이에요.');return}
  const waiting=updateRegistration?await waitForUpdate(updateRegistration):null;
  if(!waiting&&updateRegistration){notify('업데이트 파일을 준비 중이에요. 잠시 후 다시 확인해 주세요.');return}
  if(BreathCheck.needsProtection()||PracticeSets.unsaved()||PracticeSession.unsaved()||noteDirty()||(!$('#task-editor').hidden&&$('#task-form').dataset.dirty==='true')){notify('작성 중인 내용을 먼저 저장하거나 취소해 주세요. 저장 후 업데이트를 적용할 수 있어요.');return}
  if(waiting)waiting.postMessage({type:'ACTIVATE_UPDATE'});else location.reload();
 }catch{notify('업데이트를 준비하지 못했어요. 기존 버전과 기록은 유지돼요. 잠시 후 다시 확인해 주세요.')}
 finally{if(button){button.disabled=false;button.textContent='업데이트 확인'}}
}

document.addEventListener('input',e=>{
 if(e.target.id==='practice-set-name'){setDraft.name=e.target.value.slice(0,60);setDraft.dirty=true}
 if(e.target.dataset.taskSearch){const scope=e.target.dataset.taskSearch;taskView(scope).query=e.target.value.slice(0,150);$('#task-results').innerHTML=taskResults(scope)}
 if(e.target.dataset.sessionFeedback==='note')PracticeSession.setFeedback('note',e.target.value);
 if(e.target.id==='chord-search'){chordQuery=e.target.value;$('#chord-results').innerHTML=chordResults()}

 if(e.target.closest('#task-form'))$('#task-form').dataset.dirty='true';
 if(e.target.closest('#note-form')){const f=new FormData($('#note-form'));draftNote={song:String(f.get('song')),date:String(f.get('date')),text:String(f.get('text'))}}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-session-open'))PracticeSession.open();
 if(b.hasAttribute('data-breath-repeat'))BreathCheck.repeat(b.dataset.breathRepeat);
 if(b.hasAttribute('data-breath-science'))BreathCheck.science();
 if(b.hasAttribute('data-breath-task'))BreathCheck.task();
 if(b.id==='breath-open')BreathCheck.open();
 if(b.id==='breath-close')BreathCheck.close();
 if(b.id==='breath-start')BreathCheck.start();
 if(b.id==='breath-stop')BreathCheck.interrupt('manual');
 if(b.id==='breath-rest')BreathCheck.rest();
 if(b.id==='breath-save')BreathCheck.save();
 if(b.id==='breath-discard')BreathCheck.discard();
 if(b.id==='breath-discard-cancel'){breathDiscard=false;render()}
 if(b.id==='breath-history-more'){breathHistoryLimit+=20;render()}
 if(b.id==='practice-set-save')PracticeSets.save();
 if(b.id==='practice-set-cancel'){PracticeSets.reset();render()}
 if(b.hasAttribute('data-set-load'))PracticeSets.load(b.dataset.setLoad);
 if(b.hasAttribute('data-set-edit'))PracticeSets.load(b.dataset.setEdit,true);
 if(b.hasAttribute('data-set-archive'))PracticeSets.archive(b.dataset.setArchive,true);
 if(b.hasAttribute('data-set-restore'))PracticeSets.archive(b.dataset.setRestore,false);
 if(b.hasAttribute('data-session-metro'))PracticeSession.openMetro();
 if(b.id==='session-start')PracticeSession.start();
 if(b.id==='session-save')PracticeSession.save();
 if(b.hasAttribute('data-session-repeat'))PracticeSession.prepareRepeat(b.dataset.sessionRepeat);
 if(b.id==='session-history-more'){sessionHistoryLimit+=20;render()}
 if(b.hasAttribute('data-session-action'))PracticeSession.action(b.dataset.sessionAction);
 if(b.hasAttribute('data-go'))location.hash=b.dataset.go;
 if(b.id==='theme-toggle'){if(mutate(d=>{d.theme=resolveTheme()==='dark'?'light':'dark'})){applyTheme();if(page==='records')render()}}
 if(b.hasAttribute('data-theme-choice')){if(mutate(d=>{d.theme=b.dataset.themeChoice})){applyTheme();if(page==='records')render()}}
 if(b.hasAttribute('data-jump-fret')){const target=document.querySelector('[data-fret-label="'+b.dataset.jumpFret+'"]');target?.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}
 if(b.hasAttribute('data-fret')){const string=Number(b.dataset.string),fret=Number(b.dataset.fret);if(string>=1&&string<=6&&fret>=0&&fret<=24){fretSelection={string,fret};document.querySelectorAll('[data-fret]').forEach(node=>{const active=Number(node.dataset.string)===string&&Number(node.dataset.fret)===fret;node.classList.toggle('selected',active);node.setAttribute('aria-pressed',String(active));const p=FretboardTheory.position(Number(node.dataset.string),Number(node.dataset.fret),fretboardSettings());node.textContent=p.inScale?(fretboardSettings().display==='notes'?displayNote(p.note):p.degree):active?displayNote(p.note):''});$('#fret-selection').innerHTML=fretboardSelection()}}
 if(b.id==='scale-to-practice'){const s=fretboardSettings(),notes=FretboardTheory.scale(s.root,s.scale);openTask(null,null,'guitar');$('#task-title').value=displayNote(FretboardTheory.rootName(s.root,s.scale))+' '+FretboardTheory.scales[s.scale].label+' 스케일';$('#task-detail').value='구성음: '+notes.map(n=>displayNote(n.note)).join(' · ')+'\n'+FretboardTheory.ranges[s.range].label+'에서 으뜸음 위치 확인하기';$('#task-form').dataset.dirty='true'}
 if(b.hasAttribute('data-guitar-tab')){guitarTab=b.dataset.guitarTab;render()}
 if(b.hasAttribute('data-chord')){selectedChord=b.dataset.chord;render()}
 if(b.hasAttribute('data-chord-root')){chordRoot=b.dataset.chordRoot;render()}
 if(b.id==='chord-favorites-only'){chordFavoritesOnly=!chordFavoritesOnly;render()}
 if(b.id==='chord-star'){if(mutate(d=>{const list=d.favoriteChords||[];d.favoriteChords=list.includes(selectedChord)?list.filter(id=>id!==selectedChord):[...list,selectedChord]}))render()}
 if(b.id==='chord-to-practice'){const c=ChordLibrary.chords.find(c=>c.id===selectedChord);if(c){openTask(null,null,'guitar');$('#task-title').value=c.id+' 코드 운지';$('#task-detail').value='구성음: '+c.notes.map(displayNote).join(' · ')+'\n울리지 않는 줄과 손가락 위치를 확인하기';$('#task-form').dataset.dirty='true'}}
 if(b.hasAttribute('data-tab')){tab=b.dataset.tab;render()}
 if(b.hasAttribute('data-science-unit')&&VocalScience.units.some(([id])=>id===b.dataset.scienceUnit)){scienceUnit=b.dataset.scienceUnit;render();$('#content').scrollIntoView({block:'start'});document.querySelector('[data-science-unit="'+scienceUnit+'"]')?.focus({preventScroll:true})}
 if(b.hasAttribute('data-science-practice')){const practice=VocalScience.currentPractice();if(openTask(null,null,'vocal')){$('#task-title').value=practice.title;$('#task-detail').value=practice.detail;$('#task-form').dataset.dirty='true'}}
 if(b.hasAttribute('data-vocal-practice')){const practice=VocalPractice.template(b.dataset.vocalPractice);if(practice&&openTask(null,null,'vocal')){$('#task-title').value=practice.title;$('#task-detail').value=practice.detail;$('#task-form').dataset.dirty='true'}}
 if(b.hasAttribute('data-vocal-pattern')){const practice=VocalPatterns.template(b.dataset.vocalPattern);if(practice&&openTask(null,null,'vocal')){$('#task-title').value=practice.title;$('#task-detail').value=practice.detail;$('#task-form').dataset.dirty='true'}}
 if(b.hasAttribute('data-add-task'))openTask(null,null,b.dataset.category||'general');
 if(b.hasAttribute('data-filter')){taskFilter=b.dataset.filter;render()}
 if(b.id==='save-task')saveTask();
 if(b.hasAttribute('data-edit-task'))openTask(data.tasks.find(t=>t.id===b.dataset.editTask));
 if(b.hasAttribute('data-note-task'))openTask(null,data.notes.find(n=>n.id===b.dataset.noteTask));
 if(b.hasAttribute('data-up-task')){const list=visibleTasks(b.dataset.scope||'all'),index=list.findIndex(t=>t.id===b.dataset.upTask);if(index>0){const first=data.tasks.findIndex(t=>t.id===list[index].id),second=data.tasks.findIndex(t=>t.id===list[index-1].id);if(mutate(d=>{[d.tasks[first],d.tasks[second]]=[d.tasks[second],d.tasks[first]]}))render()}}
 if(b.id==='close-task'||b.id==='cancel-task')closeTask();
 if(b.id==='remove-task'&&confirm('이 연습을 삭제할까요? 지난 날짜의 완료 개수는 남아요.')){const id=$('#task-id').value;if(mutate(d=>{d.tasks=d.tasks.filter(t=>t.id!==id)})){$('#task-editor').hidden=true;render();notify('연습을 삭제했어요.')}}
 if(b.hasAttribute('data-edit-note')){if(noteDirty()&&!confirm('작성 중인 내용을 바꾸고 이 노트를 수정할까요?'))return;const n=data.notes.find(n=>n.id===b.dataset.editNote);if(n){editNoteId=n.id;draftNote={song:n.song,date:n.date,text:n.text};render();$('#note-form input').focus()}}
 if(b.id==='cancel-note-edit'){if(noteDirty()&&!confirm('수정을 취소할까요?'))return;resetNote();render()}
 if(b.hasAttribute('data-delete-note')&&confirm('이 레슨 노트를 삭제할까요?')){if(mutate(d=>{d.notes=d.notes.filter(n=>n.id!==b.dataset.deleteNote)})){if(editNoteId===b.dataset.deleteNote)resetNote();render()}}
 if(b.id==='save-best')saveGuitar(true);
 if(b.id==='guitar-play'){const selected=readGuitarForm();if(selected)document.dispatchEvent(new CustomEvent('musiclab:guitar-play',{detail:{bpm:selected.bpm,beats:4,subdivision:selected.g.subdivision}}))}
 if(b.id==='guitar-metro'){if(readGuitarForm()){const g=guitarSettings();document.dispatchEvent(new CustomEvent('musiclab:metronome',{detail:{bpm:data.bpm,beats:4,subdivision:g.subdivision}}))}}

 if(b.id==='export-before-hiss-removal'){try{const raw=localStorage.getItem(HISS_REMOVAL_BACKUP_KEY);if(!raw){notify('변경 전 사본이 없어요. 현재 백업 내보내기를 이용해 주세요.');return}download(raw,'MusicLab_Before_Hiss_Removal_'+today()+'.json');notify('변경 전 백업 파일을 내보냈어요.')}catch{notify('백업 파일을 만들지 못했어요. 기존 기록은 유지돼요.')}return}
 if(b.id==='export'){try{download(loadError?(localStorage.getItem(KEY)||'{}'):JSON.stringify(data,null,2),'MusicLab_Backup_'+today()+'.json');notify('백업 파일을 내보냈어요. 파일을 안전한 곳에 보관해 주세요.')}catch{notify('백업 파일을 만들지 못했어요. 브라우저 설정을 확인해 주세요.')}}
 if(b.id==='restore-previous'){
  try{const raw=localStorage.getItem(PREVIOUS_KEY);if(!raw){notify('되돌릴 직전 사본이 없어요.');return}const previous=JSON.parse(raw);if(!valid(previous))throw Error();if(!confirm('현재 기록을 직전 저장 상태로 되돌릴까요?'))return;if(commit(previous,{recover:true})){sessionFeedbackBuffer=null;sessionSelection=new Map();sessionRepeatSource=null;PracticeSets.reset();guitarMessage='';BreathCheck.resetRuntime();BreathCheck.recover();resetNote();render();notify('직전 저장 상태로 되돌렸어요.')}}catch{notify('직전 사본을 읽지 못했어요. 파일 백업을 사용해 주세요.')}
 }
 if(b.id==='check-update')await applyUpdate();
});
document.addEventListener('change',async e=>{
 if(e.target.id==='breath-seconds')BreathCheck.changeSeconds(e.target.value);
 if(e.target.dataset.breathField)BreathCheck.observe(e.target.dataset.breathField,e.target.value);
 if(e.target.id==='task-tempo-enabled'){for(const name of ['bpm','beats','subdivision'])$('#task-tempo-'+name).disabled=!e.target.checked;$('#task-form').dataset.dirty='true'}
 if(e.target.id==='task-note'){$('#task-form').dataset.dirty='true';taskNotePreview()}
 if(e.target.dataset.taskView&&['active','favorites','archived'].includes(e.target.value)){taskView(e.target.dataset.taskView).mode=e.target.value;render()}
 if(e.target.dataset.sessionPick){PracticeSession.setPick(e.target.dataset.sessionPick,e.target.checked);render()}
 if(e.target.dataset.sessionGoal){PracticeSession.setGoal(e.target.dataset.sessionGoal,e.target.value);render()}
 if(e.target.id==='session-scope'&&['all','general','vocal','guitar','theory'].includes(e.target.value)){sessionScope=e.target.value;render()}
 if(['effort','connection'].includes(e.target.dataset.sessionFeedback))PracticeSession.setFeedback(e.target.dataset.sessionFeedback,e.target.value);

 if(e.target.dataset.check){const id=e.target.dataset.check,checked=e.target.checked;if(!data.tasks.some(t=>t.id===id&&!t.archived))return;mutate(d=>{const ids=(d.checks[today()]||[]).filter(x=>x!==id);if(checked)ids.push(id);d.checks[today()]=ids});render()}
 if(e.target.id==='import'){
  const input=e.target,file=input.files[0];if(!file)return;
  try{if(file.size>5*1024*1024)throw Error();const incoming=JSON.parse(await file.text());if(!valid(incoming))throw Error();if(!confirm('현재 기록을 백업의 연습 '+incoming.tasks.length+'개, 노트 '+incoming.notes.length+'개로 교체할까요?'))return;if(commit(incoming,{recover:true})){sessionFeedbackBuffer=null;sessionSelection=new Map();sessionRepeatSource=null;PracticeSets.reset();BreathCheck.resetRuntime();BreathCheck.recover();resetNote();render();notify('백업을 불러왔어요.')}}catch{notify('올바른 Music Lab 백업 파일이 아니에요. 기존 기록은 유지돼요.')}finally{input.value=''}
 }
});
document.addEventListener('submit',e=>{
 const form=e.target,formId=form.getAttribute('id');if(!['task-form','note-form','guitar-form'].includes(formId))return;e.preventDefault();
 if(formId==='task-form'){saveTask();return}
 const f=new FormData(form);
 if(formId==='note-form'){
  const song=String(f.get('song')).trim(),text=String(f.get('text')).trim();if(!song||!text)return;const note={id:editNoteId||newId(),song,text,date:String(f.get('date'))};
  if(mutate(d=>{const i=d.notes.findIndex(n=>n.id===note.id);if(i>=0)d.notes[i]=note;else d.notes.push(note)})){resetNote();render();notify('레슨 노트를 저장했어요.')}
 }
 if(formId==='guitar-form')saveGuitar();

});
window.addEventListener('beforeunload',e=>{if(BreathCheck.unsaved()||PracticeSets.unsaved()||PracticeSession.unsaved()||noteDirty()||(!$('#task-editor').hidden&&$('#task-form').dataset.dirty==='true')){e.preventDefault();e.returnValue=''}});
window.addEventListener('storage',e=>{if(e.key===KEY){if(!BreathCheck.needsProtection()&&!PracticeSets.unsaved()&&!PracticeSession.unsaved()&&!noteDirty()&&!!$('#task-editor').hidden){try{const next=e.newValue?JSON.parse(e.newValue):emptyData();if(!valid(next))throw Error();knownRaw=e.newValue;data=next;guitarMessage='';storageOK=true;loadError=false;render();notify('다른 창의 기록 변경을 반영했어요.')}catch{storageOK=false;notify('다른 창에서 저장 데이터가 바뀌었어요. 새로고침해 주세요.')}}else notify('다른 창에서 기록이 바뀌었어요. 입력을 복사하고 새로고침해 주세요.')}});
let visibleDay=today();window.addEventListener('focus',()=>{if(visibleDay!==today()){visibleDay=today();if(!BreathCheck.needsProtection()&&!PracticeSets.unsaved()&&!PracticeSession.unsaved()&&!noteDirty()&&!!$('#task-editor').hidden)render()}});
window.matchMedia?.('(prefers-color-scheme: dark)')?.addEventListener?.('change',()=>{if((data.theme||'system')==='system')applyTheme()});
window.addEventListener('hashchange',render);render();
if(loadError)notify('기존 데이터를 읽지 못했어요. 기록 화면에서 원본을 백업해 주세요.');
if('serviceWorker' in navigator){
 const hadController=!!navigator.serviceWorker.controller;let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadController||reloading)return;reloading=true;location.reload()});
 navigator.serviceWorker.register('./sw.js').then(reg=>{updateRegistration=reg;if(reg.waiting)notify('새 버전이 있어요. 기록 → 업데이트 확인에서 적용해 주세요.');reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)notify('새 버전이 준비됐어요. 기록 → 업데이트 확인에서 적용해 주세요.')})})}).catch(()=>notify('오프라인 준비에 실패했어요. 인터넷 연결 상태에서 다시 열어주세요.'));
}


