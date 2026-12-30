'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MusicLabMerge=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 const fields=['schemaVersion','tasks','notes','checks','bpm','pattern','bestBpm','guitarBests','guitarTempos','guitarSettings','favoriteChords','fretboard','metronome','metroSound','practiceSets','practiceSessions','breathSessions'];
 const collections=new Set(['tasks','notes','practiceSets','practiceSessions','breathSessions']),histories=new Set(['practiceSessions','breathSessions']);
 const missing=Symbol('missing'),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const copy=x=>x===missing?missing:JSON.parse(JSON.stringify(x));
 const stable=x=>x===missing?'missing':Array.isArray(x)?'['+x.map(stable).join(',')+']':object(x)?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}':JSON.stringify(x);
 const equal=(a,b)=>stable(a)===stable(b),get=(x,k)=>object(x)&&own(x,k)?x[k]:missing;
 function project(state){const out=Object.create(null);for(const k of fields)if(own(state,k))out[k]=copy(state[k]);return out}
 function merge(base,local,remote,resolutions={}){
  const conflicts=[],describe=v=>v===missing?{exists:false}:{exists:true,value:copy(v)};
  function conflict(path,b,l,r,kind='value'){const key=JSON.stringify(path),choice=resolutions[key];if(choice==='local'||choice==='remote')return copy(choice==='local'?l:r);conflicts.push({key,path,kind,base:describe(b),local:describe(l),remote:describe(r)});return copy(l)}
  function visit(b,l,r,path){
   if(equal(l,r))return copy(l);if(equal(l,b))return copy(r);if(equal(r,b))return copy(l);
   const top=path[0];
   if((top==='bestBpm'&&path.length===1)||(top==='guitarBests'&&path.length===2)){
    const values=[b,l,r].filter(v=>typeof v==='number');if(values.length&&[l,r].every(v=>v===missing||v===null||typeof v==='number'))return Math.max(...values);
   }
   if(l===missing||r===missing)return conflict(path,b,l,r,'delete-edit');
   if(path.length===1&&collections.has(top)&&Array.isArray(l)&&Array.isArray(r)&&(b===missing||Array.isArray(b)))return records(b===missing?[]:b,l,r,path);
   if(Array.isArray(l)&&Array.isArray(r)&&(path[0]==='checks'||path[0]==='favoriteChords')&&(b===missing||Array.isArray(b))&&[l,r,b===missing?[]:b].every(xs=>xs.every(x=>typeof x==='string'))){
    const bs=new Set(b===missing?[]:b),ls=new Set(l),rs=new Set(r);return [...new Set([...r,...l])].filter(id=>ls.has(id)===bs.has(id)?rs.has(id):ls.has(id));
   }
   if(object(l)&&object(r)&&(b===missing||object(b))){
    const out=Object.create(null);for(const k of new Set([...Object.keys(b===missing?{}:b),...Object.keys(l),...Object.keys(r)])){const v=visit(get(b,k),get(l,k),get(r,k),[...path,k]);if(v!==missing)Object.defineProperty(out,k,{value:v,enumerable:true,writable:true,configurable:true})}return out;
   }
   return conflict(path,b,l,r);
  }
  function records(b,l,r,path){
   const valid=xs=>xs.every(x=>object(x)&&typeof x.id==='string')&&new Set(xs.map(x=>x.id)).size===xs.length;
   if(![b,l,r].every(valid))throw Error('Invalid record IDs');
   const bm=new Map(b.map(x=>[x.id,x])),lm=new Map(l.map(x=>[x.id,x])),rm=new Map(r.map(x=>[x.id,x])),merged=new Map();
   for(const id of new Set([...bm.keys(),...lm.keys(),...rm.keys()])){
    const bv=bm.has(id)?bm.get(id):missing,lv=lm.has(id)?lm.get(id):missing,rv=rm.has(id)?rm.get(id):missing;
    const v=histories.has(path[0])&&!equal(lv,rv)&&!equal(lv,bv)&&!equal(rv,bv)?conflict([...path,id],bv,lv,rv,'history'):visit(bv,lv,rv,[...path,id]);if(v!==missing)merged.set(id,v);
   }
   if(histories.has(path[0]))return [...merged.values()].sort((a,b)=>(a.savedAt??a.endedAt??0)-(b.savedAt??b.endedAt??0)||a.id.localeCompare(b.id));
   const bi=b.map(x=>x.id),li=l.map(x=>x.id),ri=r.map(x=>x.id),common=bi.filter(id=>lm.has(id)&&rm.has(id)),lo=li.filter(id=>common.includes(id)),ro=ri.filter(id=>common.includes(id));
   let order=!equal(lo,common)?li:ri;if(!equal(lo,common)&&!equal(ro,common)&&!equal(lo,ro))order=conflict([...path,'$order'],bi,li,ri,'order');
   return [...new Set([...order,...ri,...li])].filter(id=>merged.has(id)).map(id=>merged.get(id));
  }
  const document=visit(project(base||{}),project(local),project(remote),[]);return {document,conflicts};
 }
 return Object.freeze({fields:Object.freeze(fields),project,merge,equal});
});
