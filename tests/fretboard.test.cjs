const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={};vm.createContext(context);vm.runInContext(readFileSync('fretboard.js','utf8'),context);const F=vm.runInContext('FretboardTheory',context);
assert.equal(F.scale(0,'major').map(n=>n.note).join(','),'C,D,E,F,G,A,B');
assert.equal(F.scale(6,'major').map(n=>n.note).join(','),'F#,G#,A#,B,C#,D#,E#');
assert.equal(F.scale(3,'minor').map(n=>n.note).join(','),'Eb,F,Gb,Ab,Bb,Cb,Db');
assert.equal(F.scale(9,'minorPent').map(n=>n.note).join(','),'A,C,D,E,G');
assert.equal(F.scale(0,'majorPent').map(n=>n.degree).join(','),'1,2,3,5,6');
for(const scale of Object.keys(F.scales))for(let root=0;root<12;root++){
 const settings={root,scale,display:'notes',range:'full'},notes=F.scale(root,scale),spec=F.scales[scale];
 assert.equal(F.valid(settings),true);assert.equal(new Set(notes.map(n=>n.pc)).size,spec.intervals.length);
 notes.forEach((n,i)=>{assert.equal(F.pitch(n.note),n.pc);assert.equal((n.pc-root+12)%12,spec.intervals[i]);assert.equal(n.degree,spec.degrees[i])});
 for(let string=1;string<=6;string++)for(let fret=0;fret<=24;fret++){const p=F.position(string,fret,settings);assert.equal(p.pc,(F.tuning[string]+fret)%12);assert.equal(p.inScale,notes.some(n=>n.pc===p.pc));if(p.inScale)assert.equal(F.pitch(p.note),p.pc)}
}
const a={root:9,scale:'minorPent',display:'degrees',range:'full'};
assert.equal(F.position(6,5,a).degree,'1');assert.equal(F.position(5,0,a).degree,'1');
assert.equal(F.position(6,0,a).degree,'5');
assert.equal(F.position(1,12,a).midi-F.position(1,0,a).midi,12);
assert.equal(F.position(6,1,a).inScale,false);
assert.equal(F.valid({...a,root:12}),false);assert.equal(F.valid({...a,scale:'unknown'}),false);
assert.equal(F.position(6,24,a).midi-F.position(6,0,a).midi,24);assert.equal(F.ranges.full.to,24);assert.equal(F.valid({...a,range:'octave'}),true);
console.log('Fretboard checks passed: 12 keys x 4 scales, correct spellings, standard tuning, degrees and octave equivalence.');
