const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let now=0,nextTimer=0;const timers=new Map(),events={},windowEvents={},controls=new Map(),applied=[],settings={root:0,scale:'major',display:'notes',range:'full','metro-bpm':80},help={textContent:''};
const names=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
function choices(name){return name==='metro-bpm'?Array.from({length:211},(_,i)=>[String(i+30),String(i+30)]):name==='root'?names.map((name,i)=>[String(i),name]):name==='display'?[['notes','notes'],['degrees','degrees']]:[['major','major'],['minor','minor']]}
const document={activeElement:null,hidden:false,querySelector:()=>help,addEventListener:(name,fn)=>events[name]=fn};
function control(name){const states=new Set(),fields=new Map();return {dataset:{fretWheel:name,wheelStep:name.endsWith('-bpm')?'6':'28',wheelNumeric:name.endsWith('-bpm')?'true':'false'},attributes:{},classList:{add:n=>states.add(n),remove:n=>states.delete(n)},states,focus(){document.activeElement=this},closest(){return this},querySelector(s){if(!fields.has(s))fields.set(s,{textContent:''});return fields.get(s)},setAttribute(k,v){this.attributes[k]=v},setPointerCapture(){this.capture=true},hasPointerCapture(){return !!this.capture},releasePointerCapture(){this.capture=false;events.lostpointercapture?.({target:this})}}}
for(const name of ['root','display','metro-bpm'])controls.set(name,control(name));
const context={console,Math,String,performance:{now:()=>now},setTimeout:(fn,ms)=>{timers.set(++nextTimer,{fn,due:now+ms});return nextTimer},clearTimeout:id=>timers.delete(id),document,window:{addEventListener:(name,fn)=>windowEvents[name]=fn},wheelValue:name=>settings[name],wheelOptions:choices,applyWheelSetting:(name,value)=>{settings[name]=name==='root'||name.endsWith('-bpm')?Number(value):value;applied.push([name,value]);return true}};
vm.createContext(context);vm.runInContext(readFileSync('fretboard-controls.js','utf8'),context);
const root=controls.get('root'),display=controls.get('display');
const pointer=(target,y=200,id=1)=>({target,clientY:y,pointerId:id,isPrimary:true,button:0,preventDefault(){}});
function advance(ms){now+=ms;for(const [id,timer]of [...timers])if(timer.due<=now){timers.delete(id);timer.fn()}}
events.pointerdown(pointer(root));events.pointerup(pointer(root));advance(400);assert.equal(settings.root,0);assert.equal(applied.length,0,'short press cannot change settings');
events.pointerdown(pointer(root));advance(350);assert.equal(root.states.has('wheel-active'),true);
events.pointermove(pointer(root,144));assert.equal(root.attributes['aria-valuetext'],'D');assert.equal(settings.root,0,'drag is preview only');
events.pointerup(pointer(root,144));assert.equal(settings.root,2);assert.equal(applied.length,1);assert.equal(root.states.has('wheel-active'),false);
events.pointerdown(pointer(root));advance(350);events.pointermove(pointer(root,172));events.pointercancel(pointer(root,172));assert.equal(settings.root,2);assert.equal(root.attributes['aria-valuetext'],'D');assert.equal(applied.length,1);
events.pointerdown(pointer(root));advance(350);events.pointermove(pointer(root,-999));events.pointerup(pointer(root,-999));assert.equal(settings.root,11,'drag clamps at last item');
events.keydown({target:root,key:'Home',preventDefault(){}});assert.equal(settings.root,0);
events.keydown({target:root,key:'ArrowUp',preventDefault(){}});assert.equal(settings.root,1);
let prevented=false;document.activeElement=null;events.wheel({target:root,deltaY:80,deltaMode:0,preventDefault(){prevented=true}});assert.equal(settings.root,1);assert.equal(prevented,false,'unfocused wheel preserves page scroll');
root.focus();now+=500;events.wheel({target:root,deltaY:80,deltaMode:0,preventDefault(){prevented=true}});assert.equal(settings.root,2);assert.equal(prevented,true);
events.pointerdown(pointer(display));advance(350);events.pointermove(pointer(display,172));events.pointerup(pointer(display,172));assert.equal(settings.display,'degrees');
events.pointerdown(pointer(root));advance(350);events.pointermove(pointer(root,144));document.hidden=true;events.visibilitychange();assert.equal(settings.root,2,'leaving page cancels preview');
document.hidden=false;const tempo=controls.get('metro-bpm');events.pointerdown(pointer(tempo));advance(350);events.pointermove(pointer(tempo,140));assert.equal(tempo.attributes['aria-valuetext'],'90');events.pointerup(pointer(tempo,140));assert.equal(settings['metro-bpm'],90);
console.log('Hold/scroll checks passed: short press, delayed drag, preview/commit, cancellation, limits, keyboard, focused wheel and visibility.');
