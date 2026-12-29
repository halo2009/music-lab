'use strict';
const MetroTiming=Object.freeze({
 valid(m){return !!(m&&Number.isInteger(m.bpm)&&m.bpm>=30&&m.bpm<=240&&[2,3,4].includes(m.beats)&&[1,2,3,4].includes(m.subdivision))},
 step(elapsed,bpm,subdivision){return Math.max(0,Math.floor(elapsed/(60000/bpm/subdivision)))},
 position(step,beats,subdivision){return {beat:Math.floor(step/subdivision)%beats,sub:step%subdivision}},
 tapBpm(taps){if(taps.length<2)return null;const gaps=taps.slice(1).map((t,i)=>t-taps[i]).sort((a,b)=>a-b);const mid=Math.floor(gaps.length/2),gap=gaps.length%2?gaps[mid]:(gaps[mid-1]+gaps[mid])/2;return Math.max(30,Math.min(240,Math.round(60000/gap)))}
});
// Short, generic timing clicks for practice; no song audio or recordings.
class MetroAudio {
 constructor(factory,onStop){this.factory=factory;this.onStop=onStop;this.context=null;this.generation=0;this.nodes=new Set();this.queue=[];this.timer=null;this.running=false}
 async prepare(){const generation=++this.generation;if(!this.context){this.context=this.factory();this.context.onstatechange=()=>{if(this.running&&this.context.state!=='running')this.onStop('오디오가 중단되어 정지했어요. 다시 시작해 주세요.')}}
 await this.context.resume();if(generation!==this.generation)return false;if(this.context.state!=='running')throw Error('audio unavailable');return true}
 begin(m,volume){this.settings={...m};this.master=this.context.createGain();this.master.gain.value=volume*0.28;this.master.connect(this.context.destination);this.running=true;this.nextTime=this.context.currentTime+0.04;this.startTime=this.nextTime;this.step=0;this.queue=[];this.schedule()}
 setVolume(volume){if(this.master&&this.context)this.master.gain.setTargetAtTime(volume*0.28,this.context.currentTime,0.01)}
 schedule(){if(!this.running)return;const c=this.context;if(c.state!=='running'){this.onStop('오디오가 중단되어 정지했어요. 다시 시작해 주세요.');return}
 if(this.nextTime<c.currentTime-0.05){this.onStop('박자 예약이 지연되어 정지했어요. 다시 시작해 주세요.');return}
 while(this.nextTime<c.currentTime+0.1){const p=MetroTiming.position(this.step,this.settings.beats,this.settings.subdivision),osc=c.createOscillator(),gain=c.createGain(),time=this.nextTime;osc.type='sine';osc.frequency.value=p.sub?700:p.beat===0?1600:1100;gain.gain.setValueAtTime(0.001,time);gain.gain.exponentialRampToValueAtTime(p.sub?0.35:1,time+0.002);gain.gain.exponentialRampToValueAtTime(0.001,time+0.024);osc.connect(gain);gain.connect(this.master);const pair={osc,gain};this.nodes.add(pair);osc.onended=()=>{this.nodes.delete(pair);osc.disconnect();gain.disconnect()};osc.start(time);osc.stop(time+0.026);this.queue.push({time,step:this.step});this.step++;this.nextTime=this.startTime+this.step*60/this.settings.bpm/this.settings.subdivision}
 this.timer=setTimeout(()=>this.schedule(),25)}
 position(){let step=-1;while(this.queue.length&&this.queue[0].time<=this.context.currentTime)step=this.queue.shift().step;return step}
 stop(){this.generation++;this.running=false;clearTimeout(this.timer);this.timer=null;if(this.master){try{this.master.gain.cancelScheduledValues(this.context.currentTime);this.master.gain.setValueAtTime(0,this.context.currentTime);this.master.disconnect()}catch{}this.master=null}for(const {osc,gain}of this.nodes){try{osc.stop();osc.disconnect();gain.disconnect()}catch{}}this.nodes.clear();this.queue=[]}
}
(()=>{
 const $=s=>document.querySelector(s);
 let startAttempt=0,playing=false,pending=false,startAt=0,lastStep=-1,frame=null,taps=[],bpm=80,beats=4,subdivision=1,elapsedDisplay=-1;
 let sound={enabled:true,volume:25};
 const panel=$('#metro-panel'),toggle=$('#metro-toggle'),start=$('#metro-start'),status=$('#metro-status');
 const audio=new MetroAudio(()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('no Web Audio');return new C()},message=>stop(message));
 const setting=()=>({bpm,beats,subdivision});
 function soundControls(){$('#metro-sound').checked=sound.enabled;$('#metro-volume').value=String(sound.volume);$('#metro-volume-label').textContent=sound.volume+'%'}
 function lock(locked){document.querySelectorAll('[data-fret-wheel^="metro-"]').forEach(e=>{e.setAttribute('aria-disabled',String(locked));e.setAttribute('tabindex',locked?'-1':'0')});$('#metro-tap').disabled=locked}
 function controls(){for(const [field,label]of [['bpm','속도 BPM'],['beats','박자'],['subdivision','한 박 나누기']])$('#metro-'+field+'-control').innerHTML=fretChoice('metro-'+field,label,wheelOptions('metro-'+field),String(setting()[field]));lock(playing||pending);soundControls()}
 function drawDots(){$('#metro-beat-lights').innerHTML=Array.from({length:beats},(_,i)=>'<span class="beat-light '+(i===0?'first':'')+'" data-beat="'+i+'">'+(i+1)+'</span>').join('');$('#metro-sub-lights').innerHTML=Array.from({length:subdivision},(_,i)=>'<span class="sub-light" data-sub="'+i+'"></span>').join('');$('#metro-beat-label').textContent='준비'}
 function load(m){bpm=m.bpm;beats=m.beats;subdivision=m.subdivision;controls();drawDots()}
 function readSaved(){const s=data.practiceSession,x=s?.phase==='running'?s.items[s.index]:null;sound={enabled:true,volume:25,...data.metroSound};load(x?.tempo||data.metronome||{bpm:80,beats:4,subdivision:1})}
 function applySettings(m,keepTaps=false){if(playing||pending||!MetroTiming.valid(m))return false;if(!mutate(d=>{d.metronome={bpm:m.bpm,beats:m.beats,subdivision:m.subdivision}})){status.textContent='설정을 저장하지 못해 이전 값을 유지했어요.';return false}load(m);if(!keepTaps)taps=[];status.textContent='설정 저장됨 · 직접 시작을 눌러 주세요.';return true}
 function stop(message='정지'){startAttempt++;playing=false;pending=false;audio.stop();cancelAnimationFrame(frame);frame=null;start.textContent='시작';start.setAttribute('aria-pressed','false');toggle.classList.remove('running');lock(false);status.textContent=message;$('#metro-beat-label').textContent='준비';document.querySelectorAll('.beat-light,.sub-light').forEach(e=>e.classList.remove('lit'))}
 function tick(now){if(!playing)return;const elapsed=sound.enabled?Math.max(0,(audio.context.currentTime-audio.startTime)*1000):Math.max(0,now-startAt),step=sound.enabled?audio.position():MetroTiming.step(elapsed,bpm,subdivision);
 if(step>=0&&step!==lastStep){lastStep=step;const pos=MetroTiming.position(step,beats,subdivision);document.querySelectorAll('.beat-light').forEach((e,i)=>e.classList.toggle('lit',i===pos.beat));document.querySelectorAll('.sub-light').forEach((e,i)=>e.classList.toggle('lit',i===pos.sub));$('#metro-beat-label').textContent=(pos.beat+1)+'박 · '+(pos.sub+1)+'/'+subdivision}
 const sec=Math.floor(elapsed/1000);if(sec!==elapsedDisplay){elapsedDisplay=sec;$('#metro-time').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}frame=requestAnimationFrame(tick)}
 toggle.addEventListener('click',()=>{if(panel.hidden){if(!playing&&!pending)readSaved();panel.hidden=false;toggle.setAttribute('aria-expanded','true');panel.scrollIntoView({behavior:'smooth',block:'start'})}else{panel.hidden=true;toggle.setAttribute('aria-expanded','false')}});
 $('#metro-close').addEventListener('click',()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus()});
 start.addEventListener('click',async()=>{if(playing||pending){stop();return}const attempt=++startAttempt;pending=true;start.textContent='취소';lock(true);try{if(sound.enabled&&!await audio.prepare())return;if(attempt!==startAttempt)return;if(!pending||document.hidden){stop();return}const m=setting(),mode=sound.enabled?'audio':'visual';if(typeof PracticeSession!=='undefined'&&!PracticeSession.canRecordTempo(m,mode)){stop('한 항목의 재생 설정 기록은 20개까지예요. 연습을 마무리한 뒤 새 진행을 시작해 주세요.');return}
 if(!mutate(d=>{d.metronome=m;if(typeof PracticeSession!=='undefined')PracticeSession.recordTempo(d,m,mode)})){stop('저장에 실패해 재생을 시작하지 않았어요.');return}pending=false;playing=true;lastStep=-1;elapsedDisplay=-1;startAt=performance.now();drawDots();if(sound.enabled){audio.begin(m,sound.volume/100);if(!audio.running)return}start.textContent='정지';start.setAttribute('aria-pressed','true');toggle.classList.add('running');lock(true);status.textContent=sound.enabled?'클릭음 재생 중 · 첫 박 강조':'화면 박자 표시 중 · 소리 꺼짐';tick(startAt)}catch{if(attempt!==startAttempt)return;stop('클릭음을 시작하지 못했어요. 소리를 끄고 화면 모드로 사용할 수 있어요.')}});
 $('#metro-sound').addEventListener('change',()=>{const next={...sound,enabled:$('#metro-sound').checked};if(playing||pending)stop('소리 설정이 바뀌었어요. 다시 시작해 주세요.');if(mutate(d=>{d.metroSound=next}))sound=next;soundControls()});
 $('#metro-volume').addEventListener('input',()=>{const volume=Number($('#metro-volume').value);if(!Number.isInteger(volume)||volume<0||volume>100)return;const next={...sound,volume};if(mutate(d=>{d.metroSound=next})){sound=next;audio.setVolume(volume/100)}soundControls()});
 $('#metro-tap').addEventListener('click',()=>{const now=performance.now();if(taps.length&&now-taps[taps.length-1]>2200)taps=[];taps.push(now);taps=taps.slice(-6);const value=MetroTiming.tapBpm(taps);if(value){if(applySettings({...setting(),bpm:value},true))status.textContent='탭 템포 '+value+' BPM'}else status.textContent='같은 간격으로 한 번 더 눌러주세요.'});
 document.addEventListener('musiclab:metrosetting',e=>{const d=e.detail;if(!d||!['bpm','beats','subdivision'].includes(d.field))return;d.accepted=applySettings({...setting(),[d.field]:d.value});if(d.accepted)document.querySelector('[data-fret-wheel="metro-'+d.field+'"]')?.focus({preventScroll:true})});
 document.addEventListener('musiclab:metronome',e=>{stop();const m=e.detail;if(!m)return;if(applySettings({bpm:m.bpm,beats:m.beats||4,subdivision:m.subdivision})){panel.hidden=false;toggle.setAttribute('aria-expanded','true');status.textContent='연습 설정 적용 · 시작을 눌러 주세요.';panel.scrollIntoView({behavior:'smooth',block:'start'})}});
 document.addEventListener('musiclab:session-state',e=>{stop('연습 상태가 바뀌어 정지했어요.');if(MetroTiming.valid(e.detail?.tempo))load(e.detail.tempo)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(playing||pending))stop('화면을 떠나 정지했어요. 다시 시작해 주세요.')});
 window.addEventListener('pagehide',()=>stop());window.addEventListener('hashchange',()=>{if(!panel.hidden&&!playing&&!pending)readSaved()});window.addEventListener('storage',e=>{if(e.key==='musiclab.data'){stop('다른 창의 설정 변경으로 정지했어요.');readSaved()}});
 readSaved();
})();

