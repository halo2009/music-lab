'use strict';
// Visual metronome only. No audio is synthesized or played in this preview.
const MetroTiming=Object.freeze({
 step(elapsed,bpm,subdivision){return Math.max(0,Math.floor(elapsed/(60000/bpm/subdivision)))},
 position(step,beats,subdivision){return {beat:Math.floor(step/subdivision)%beats,sub:step%subdivision}},
 tapBpm(taps){if(taps.length<2)return null;const gaps=taps.slice(1).map((t,i)=>t-taps[i]).sort((a,b)=>a-b);const mid=Math.floor(gaps.length/2),gap=gaps.length%2?gaps[mid]:(gaps[mid-1]+gaps[mid])/2;return Math.max(30,Math.min(240,Math.round(60000/gap)))}
});
(()=>{
 const $=s=>document.querySelector(s);
 let playing=false,startAt=0,lastStep=-1,frame=null,taps=[],bpm=80,beats=4,subdivision=1,elapsedDisplay=-1;
 const panel=$('#metro-panel'),toggle=$('#metro-toggle'),start=$('#metro-start'),status=$('#metro-status');
 function readSaved(){const m=data.metronome||{bpm:80,beats:4,subdivision:1};bpm=m.bpm;beats=m.beats;subdivision=m.subdivision;$('#metro-bpm').value=bpm;$('#metro-beats').value=beats;$('#metro-subdivision').value=subdivision;drawDots()}
 function drawDots(){$('#metro-beat-lights').innerHTML=Array.from({length:beats},(_,i)=>'<span class="beat-light '+(i===0?'first':'')+'" data-beat="'+i+'">'+(i+1)+'</span>').join('');$('#metro-sub-lights').innerHTML=Array.from({length:subdivision},(_,i)=>'<span class="sub-light" data-sub="'+i+'"></span>').join('');$('#metro-beat-label').textContent='준비'}
 function setting(){return {bpm,beats,subdivision}}
 function persist(){return mutate(d=>{d.metronome=setting()})}
 function stop(message='정지'){
  playing=false;cancelAnimationFrame(frame);frame=null;start.textContent='시작';start.setAttribute('aria-pressed','false');toggle.classList.remove('running');document.querySelectorAll('[data-metro-setting]').forEach(e=>e.disabled=false);$('#metro-tap').disabled=false;status.textContent=message;$('#metro-beat-label').textContent='준비';document.querySelectorAll('.beat-light,.sub-light').forEach(e=>e.classList.remove('lit'));
 }
 function tick(now){
  if(!playing)return;const elapsed=Math.max(0,now-startAt),step=MetroTiming.step(elapsed,bpm,subdivision),pos=MetroTiming.position(step,beats,subdivision);
  if(step!==lastStep){lastStep=step;document.querySelectorAll('.beat-light').forEach((e,i)=>e.classList.toggle('lit',i===pos.beat));document.querySelectorAll('.sub-light').forEach((e,i)=>e.classList.toggle('lit',i===pos.sub));$('#metro-beat-label').textContent=(pos.beat+1)+'박 · '+(pos.sub+1)+'/'+subdivision;}
  const sec=Math.floor(elapsed/1000);if(sec!==elapsedDisplay){elapsedDisplay=sec;$('#metro-time').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
  frame=requestAnimationFrame(tick);
 }
 function readInputs(){const n=Number($('#metro-bpm').value),b=Number($('#metro-beats').value),s=Number($('#metro-subdivision').value);if(!Number.isInteger(n)||n<30||n>240){status.textContent='BPM은 30~240 사이의 정수로 입력해 주세요.';$('#metro-bpm').focus();return false}if(![2,3,4].includes(b)||![1,2,3,4].includes(s))return false;bpm=n;beats=b;subdivision=s;return true}
 function applyInputs(){if(!readInputs())return false;drawDots();if(!persist()){status.textContent='설정을 저장하지 못했어요. 이번 연습에는 적용돼요.'}else status.textContent='설정 저장됨 · 소리 없음';return true}
 function show(){if(panel.hidden){readSaved();panel.hidden=false;toggle.setAttribute('aria-expanded','true');panel.scrollIntoView({behavior:'smooth',block:'start'})}else{panel.hidden=true;toggle.setAttribute('aria-expanded','false')}}
 toggle.addEventListener('click',show);
 $('#metro-close').addEventListener('click',()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus()});
 start.addEventListener('click',()=>{
  if(playing){stop();return}if(!readInputs())return;
  persist();playing=true;lastStep=-1;elapsedDisplay=-1;startAt=performance.now();drawDots();start.textContent='정지';start.setAttribute('aria-pressed','true');toggle.classList.add('running');status.textContent='화면 박자 표시 중 · 소리 없음';document.querySelectorAll('[data-metro-setting]').forEach(e=>e.disabled=true);$('#metro-tap').disabled=true;tick(startAt);
 });
 document.querySelectorAll('[data-metro-setting]').forEach(e=>e.addEventListener('change',applyInputs));
 document.querySelectorAll('[data-bpm-change]').forEach(e=>e.addEventListener('click',()=>{$('#metro-bpm').value=Math.max(30,Math.min(240,(Number($('#metro-bpm').value)||80)+Number(e.dataset.bpmChange)));taps=[];applyInputs()}));
 $('#metro-tap').addEventListener('click',()=>{const now=performance.now();if(taps.length&&now-taps[taps.length-1]>2200)taps=[];taps.push(now);taps=taps.slice(-6);const value=MetroTiming.tapBpm(taps);if(value){$('#metro-bpm').value=value;applyInputs();status.textContent='탭 템포 '+value+' BPM · 소리 없음'}else status.textContent='같은 간격으로 한 번 더 눌러주세요.'});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop('화면을 떠나 정지했어요. 다시 시작해 주세요.')});
 window.addEventListener('pagehide',()=>stop());
 window.addEventListener('hashchange',()=>{if(!panel.hidden&&!playing)readSaved()});
 document.addEventListener('musiclab:metronome',e=>{
  stop();const m=e.detail;if(!m||!Number.isInteger(m.bpm)||m.bpm<30||m.bpm>240||![1,2,3,4].includes(m.subdivision))return;
  bpm=m.bpm;beats=4;subdivision=m.subdivision;$('#metro-bpm').value=bpm;$('#metro-beats').value=beats;$('#metro-subdivision').value=subdivision;drawDots();persist();panel.hidden=false;toggle.setAttribute('aria-expanded','true');status.textContent='기타 연습 설정 적용 · 소리 없음';panel.scrollIntoView({behavior:'smooth',block:'start'});
 });
 readSaved();
})();
