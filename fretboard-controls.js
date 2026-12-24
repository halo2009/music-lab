'use strict';
const FretWheelMath=Object.freeze({
 clamp(index,length){return Math.max(0,Math.min(length-1,index))},
 drag(base,deltaY,length){return this.clamp(base+Math.round(-deltaY/28),length)}
});
(()=>{
 let gesture=null,lastWheelTime=-Infinity,wheelName=null,wheelTotal=0;
 const help=()=>document.querySelector('#fret-wheel-help');
 function announce(message){const node=help();if(node)node.textContent=message}
 function options(name){return fretOptions(name,fretboardSettings())}
 function index(name){return Math.max(0,options(name).findIndex(([id])=>id===String(fretboardSettings()[name])))}
 function paint(control,name,value){
  const list=options(name),i=FretWheelMath.clamp(value,list.length),main=control.querySelector('[data-wheel-value]'),before=control.querySelector('[data-wheel-before]'),after=control.querySelector('[data-wheel-after]');
  if(main)main.textContent=list[i][1];if(before)before.textContent=list[i-1]?.[1]||'처음';if(after)after.textContent=list[i+1]?.[1]||'마지막';
  control.setAttribute('aria-valuenow',String(i+1));control.setAttribute('aria-valuetext',list[i][1]);return i;
 }
 function cancel(){
  if(!gesture)return;const g=gesture;gesture=null;clearTimeout(g.timer);g.control.classList.remove('wheel-active');paint(g.control,g.name,index(g.name));try{if(g.control.hasPointerCapture?.(g.pointerId))g.control.releasePointerCapture(g.pointerId)}catch{}
 }
 function finish(event){
  if(!gesture||gesture.pointerId!==event.pointerId)return;
  const g=gesture;gesture=null;clearTimeout(g.timer);g.control.classList.remove('wheel-active');
  try{if(g.control.hasPointerCapture?.(g.pointerId))g.control.releasePointerCapture(g.pointerId)}catch{}
  if(g.active&&g.preview!==g.base){const saved=changeFretSetting(g.name,options(g.name)[g.preview][0]);if(saved!==false)announce('설정을 적용했어요. 꾹 누른 뒤 위아래로 끌면 다시 바꿀 수 있어요.');else {paint(g.control,g.name,index(g.name));announce('저장하지 못해 이전 값을 유지했어요.')}}
  else {paint(g.control,g.name,index(g.name));announce('꾹 누른 뒤 위아래로 끌기 · 클릭 후 마우스 휠 · 방향키로 변경')}
 }
 document.addEventListener('pointerdown',event=>{
  const control=event.target.closest?.('[data-fret-wheel]');if(!control||event.isPrimary===false||(event.button!==undefined&&event.button!==0))return;
  cancel();const name=control.dataset.fretWheel,base=index(name);control.focus({preventScroll:true});
  gesture={control,name,base,preview:base,startY:event.clientY,lastY:event.clientY,pointerId:event.pointerId,active:false,timer:null};
  try{control.setPointerCapture(event.pointerId)}catch{}
  const g=gesture;g.timer=setTimeout(()=>{if(gesture!==g)return;g.active=true;g.startY=g.lastY;control.classList.add('wheel-active');paint(control,name,g.preview);announce('위아래로 끌어 고른 뒤 손을 떼면 적용돼요.')},300);
 });
 document.addEventListener('pointermove',event=>{
  if(!gesture||gesture.pointerId!==event.pointerId)return;
  gesture.lastY=event.clientY;if(!gesture.active)return;
  event.preventDefault();gesture.preview=paint(gesture.control,gesture.name,FretWheelMath.drag(gesture.base,event.clientY-gesture.startY,options(gesture.name).length));
 },{passive:false});
 document.addEventListener('pointerup',finish);
 document.addEventListener('pointercancel',event=>{if(gesture?.pointerId===event.pointerId)cancel()});
 document.addEventListener('lostpointercapture',event=>{if(gesture?.control===event.target)cancel()});
 document.addEventListener('wheel',event=>{
  const control=event.target.closest?.('[data-fret-wheel]');if(!control||(document.activeElement!==control&&!gesture?.active))return;
  event.preventDefault();const name=control.dataset.fretWheel;if(wheelName!==name){wheelName=name;wheelTotal=0}
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?120:1);wheelTotal+=delta;
  if(Math.abs(wheelTotal)<40)return;
  const step=Math.sign(wheelTotal);wheelTotal=0;
  if(gesture?.active&&gesture.control===control){gesture.preview=paint(control,name,FretWheelMath.clamp(gesture.preview+step,options(name).length));return}
  const now=performance.now();if(now-lastWheelTime<120)return;lastWheelTime=now;
  const list=options(name),before=index(name),next=FretWheelMath.clamp(before+step,list.length);if(before!==next)changeFretSetting(name,list[next][0]);
 },{passive:false});
 document.addEventListener('keydown',event=>{
  const control=event.target.closest?.('[data-fret-wheel]');if(!control)return;
  if(event.key==='Escape'){cancel();return}
  const list=options(control.dataset.fretWheel),before=index(control.dataset.fretWheel);
  const next=event.key==='ArrowUp'||event.key==='ArrowRight'?before+1:event.key==='ArrowDown'||event.key==='ArrowLeft'?before-1:event.key==='Home'?0:event.key==='End'?list.length-1:null;
  if(next===null)return;event.preventDefault();cancel();const chosen=FretWheelMath.clamp(next,list.length);if(chosen!==before)changeFretSetting(control.dataset.fretWheel,list[chosen][0]);
 });
 window.addEventListener('blur',cancel);window.addEventListener('hashchange',cancel);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
})();
