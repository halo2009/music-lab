'use strict';
const FretboardTheory=(()=>{
 const natural={C:0,D:2,E:4,F:5,G:7,A:9,B:11},letters=['C','D','E','F','G','A','B'];
 const majorRoots=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
 const minorRoots=['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'];
 const sharps=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],flats=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
 const scales={
  major:{label:'메이저',intervals:[0,2,4,5,7,9,11],degrees:['1','2','3','4','5','6','7'],letters:[0,1,2,3,4,5,6],minor:false,explanation:'반음 간격은 2–2–1–2–2–2–1이에요. 1은 선택한 키의 으뜸음이에요.'},
  minor:{label:'내추럴 마이너',intervals:[0,2,3,5,7,8,10],degrees:['1','2','♭3','4','5','♭6','♭7'],letters:[0,1,2,3,4,5,6],minor:true,explanation:'같은 으뜸음의 메이저와 비교하면 3·6·7도가 반음 낮아요. 여기서는 화성·가락 단음계가 아닌 자연단음계를 표시해요.'},
  majorPent:{label:'메이저 펜타토닉',intervals:[0,2,4,7,9],degrees:['1','2','3','5','6'],letters:[0,1,2,4,5],minor:false,explanation:'메이저 스케일에서 4·7도를 뺀 다섯 음이에요.'},
  minorPent:{label:'마이너 펜타토닉',intervals:[0,3,5,7,10],degrees:['1','♭3','4','5','♭7'],letters:[0,2,3,4,6],minor:true,explanation:'내추럴 마이너에서 2·♭6도를 뺀 다섯 음이에요. 도수는 같은 으뜸음의 메이저 기준으로 표시해요.'}
 };
 const ranges={full:{label:'전체 0~24',from:0,to:24},octave:{label:'0~12',from:0,to:12},low:{label:'0~5프렛',from:0,to:5},middle:{label:'5~9프렛',from:5,to:9},high:{label:'9~12프렛',from:9,to:12},upper:{label:'12~17프렛',from:12,to:17},top:{label:'17~24프렛',from:17,to:24}};
 const tuning={1:64,2:59,3:55,4:50,5:45,6:40};
 function rootName(root,type){return (scales[type].minor?minorRoots:majorRoots)[root]}
 function pitch(note){return (natural[note[0]]+[...note.slice(1)].reduce((sum,c)=>sum+(c==='#'?1:c==='b'?-1:0),0)+24)%12}
 function scale(root,type){
  const spec=scales[type],name=rootName(root,type),letterIndex=letters.indexOf(name[0]);
  return spec.intervals.map((offset,i)=>{
   const pc=(root+offset)%12,letter=letters[(letterIndex+spec.letters[i])%7];let accidental=(pc-natural[letter]+12)%12;if(accidental>6)accidental-=12;
   return {note:letter+(accidental>0?'#'.repeat(accidental):'b'.repeat(-accidental)),pc,degree:spec.degrees[i]};
  });
 }
 function position(string,fret,settings){
  const midi=tuning[string]+fret,pc=midi%12,notes=scale(settings.root,settings.scale),entry=notes.find(n=>n.pc===pc),spell=rootName(settings.root,settings.scale).includes('b')?flats:sharps;
  return {string,fret,midi,pc,note:entry?.note||spell[pc],degree:entry?.degree||null,inScale:!!entry};
 }
 function valid(s){return !!(s&&Number.isInteger(s.root)&&s.root>=0&&s.root<12&&Object.prototype.hasOwnProperty.call(scales,s.scale)&&['notes','degrees'].includes(s.display)&&Object.prototype.hasOwnProperty.call(ranges,s.range))}
 return {scales,ranges,tuning,rootName,pitch,scale,position,valid};
})();
