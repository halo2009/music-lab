const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={};vm.createContext(context);vm.runInContext(readFileSync('chord-library.js','utf8'),context);
const lib=vm.runInContext('ChordLibrary',context),tuning=[40,45,50,55,59,64];
assert.equal(lib.chords.length,31);assert.equal(new Set(lib.chords.map(c=>c.id)).size,31);
for(const c of lib.chords){
 const type=lib.types[c.type],root=lib.pitch(c.root);
 assert.equal(c.notes.length,type.intervals.length,c.id+' note count');
 assert.equal(c.notes.map(n=>(lib.pitch(n)-root+12)%12).join(','),type.intervals.join(','),c.id+' spelling and formula');
 const actual=[...new Set(c.frets.flatMap((f,i)=>f<0?[]:[(tuning[i]+f)%12]))].sort((a,b)=>a-b).join(',');
 const expected=c.notes.map(lib.pitch).sort((a,b)=>a-b).join(',');
 assert.equal(actual,expected,c.id+' fingering must include exactly chord tones');
 assert.equal(c.frets.length,6);assert.equal(c.fingers.length,6);
 for(let i=0;i<6;i++)assert.equal(c.frets[i]>0?c.fingers[i]>=1&&c.fingers[i]<=4:c.fingers[i]===0,true,c.id+' finger number');
 if(c.barre){const [f,a,b]=c.barre;assert.equal(a<b,true);for(let i=a;i<=b;i++)assert.equal(c.frets[i]>=f,true,c.id+' barre cannot mute a lower fret')}
 const svg=lib.diagram(c);assert.equal(svg.includes('role="img"'),true);assert.equal(svg.includes('undefined'),false);assert.equal(svg.includes('NaN'),false);
}
assert.equal(lib.strings(lib.chords.find(c=>c.id==='C'))[0].note,null);
assert.equal(lib.strings(lib.chords.find(c=>c.id==='D'))[5].note,'F#');
console.log('Chord checks passed: 31 voicings, pitch sets, note spellings, degrees, finger numbers, barres and diagram labels.');
