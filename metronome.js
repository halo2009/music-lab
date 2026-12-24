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
 const setting=()=>({bpm,beats,subdivision});
 function lock(locked){document.querySelectorAll('[data-fret-wheel^="metro-"]').forEach(e=>{e.setAttribute('aria-disabled',String(locked));e.setAttribute('tabindex',locked?'-1':'0')});$('#metro-tap').disabled=locked}
 function controls(){for(const [field,label] of [['bpm','속도 BPM'],['beats','박자'],['subdivision','한 박 나누기']])$('#metro-'+field+'-control').innerHTML=fretChoice('metro-'+field,label,wheelOptions('metro-'+field),String(setting()[field]));lock(playing)}
 function drawDots(){$('#metro-beat-lights').innerHTML=Array.from({length:beats},(_,i)=>'<span class="beat-light '+(i===0?'first':'')+'" data-beat="'+i+'">'+(i+1)+'</span>').join('');$('#metro-sub-lights').innerHTML=Array.from({length:subdivision},(_,i)=>'<span class="sub-light" data-sub="'+i+'"></span>').join('');$('#metro-beat-label').textContent='준비'}
 function readSaved(){const m=data.metronome||{bpm:80,beats:4,subdivision:1};bpm=m.bpm;beats=m.beats;subdivision=m.subdivision;controls();drawDots()}
 function applySettings(m,keepTaps=false){
  if(playing||!m||!Number.isInteger(m.bpm)||m.bpm<30||m.bpm>240||![2,3,4].includes(m.beats)||![1,2,3,4].includes(m.subdivision))return false;
  if(!mutate(d=>{d.metronome={...m}})){status.textContent='설정을 저장하지 못해 이전 값을 유지했어요.';return false}
  bpm=m.bpm;beats=m.beats;subdivision=m.subdivision;if(!keepTaps)taps=[];controls();drawDots();status.textContent='설정 저장됨 · 소리 없음';return true;
 }
 function stop(message='정지'){playing=false;cancelAnimationFrame(frame);frame=null;start.textContent='시작';start.setAttribute('aria-pressed','false');toggle.classList.remove('running');lock(false);status.textContent=message;$('#metro-beat-label').textContent='준비';document.querySelectorAll('.beat-light,.sub-light').forEach(e=>e.classList.remove('lit'))}
 function tick(now){
  if(!playing)return;const elapsed=Math.max(0,now-startAt),step=MetroTiming.step(elapsed,bpm,subdivision),pos=MetroTiming.position(step,beats,subdivision);
  if(step!==lastStep){lastStep=step;document.querySelectorAll('.beat-light').forEach((e,i)=>e.classList.toggle('lit',i===pos.beat));document.querySelectorAll('.sub-light').forEach((e,i)=>e.classList.toggle('lit',i===pos.sub));$('#metro-beat-label').textContent=(pos.beat+1)+'박 · '+(pos.sub+1)+'/'+subdivision}
  const sec=Math.floor(elapsed/1000);if(sec!==elapsedDisplay){elapsedDisplay=sec;$('#metro-time').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}frame=requestAnimationFrame(tick);
 }
 toggle.addEventListener('click',()=>{if(panel.hidden){if(!playing)readSaved();panel.hidden=false;toggle.setAttribute('aria-expanded','true');panel.scrollIntoView({behavior:'smooth',block:'start'})}else{panel.hidden=true;toggle.setAttribute('aria-expanded','false')}});
 $('#metro-close').addEventListener('click',()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus()});
 start.addEventListener('click',()=>{if(playing){stop();return}const saved=mutate(d=>{d.metronome=setting()});playing=true;lastStep=-1;elapsedDisplay=-1;startAt=performance.now();drawDots();start.textContent='정지';start.setAttribute('aria-pressed','true');toggle.classList.add('running');lock(true);status.textContent=saved?'화면 박자 표시 중 · 소리 없음':'화면 박자 표시 중 · 설정 저장 실패 · 소리 없음';tick(startAt)});
 $('#metro-tap').addEventListener('click',()=>{const now=performance.now();if(taps.length&&now-taps[taps.length-1]>2200)taps=[];taps.push(now);taps=taps.slice(-6);const value=MetroTiming.tapBpm(taps);if(value){if(applySettings({...setting(),bpm:value},true))status.textContent='탭 템포 '+value+' BPM · 소리 없음'}else status.textContent='같은 간격으로 한 번 더 눌러주세요.'});
 document.addEventListener('musiclab:metrosetting',e=>{const d=e.detail;if(!d||!['bpm','beats','subdivision'].includes(d.field))return;d.accepted=applySettings({...setting(),[d.field]:d.value});if(d.accepted)document.querySelector('[data-fret-wheel="metro-'+d.field+'"]')?.focus({preventScroll:true})});
 document.addEventListener('musiclab:metronome',e=>{stop();const m=e.detail;if(!m)return;if(applySettings({bpm:m.bpm,beats:4,subdivision:m.subdivision})){panel.hidden=false;toggle.setAttribute('aria-expanded','true');status.textContent='기타 연습 설정 적용 · 소리 없음';panel.scrollIntoView({behavior:'smooth',block:'start'})}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop('화면을 떠나 정지했어요. 다시 시작해 주세요.')});
 window.addEventListener('pagehide',()=>stop());window.addEventListener('hashchange',()=>{if(!panel.hidden&&!playing)readSaved()});window.addEventListener('storage',e=>{if(e.key==='musiclab.data'&&!playing)readSaved()});
 readSaved();
})();
