'use strict';
const ChordLibrary=(()=>{
 const types={
  major:{label:'메이저',degrees:['1','3','5'],intervals:[0,4,7],explanation:'루트에서 장3도와 완전5도를 쌓은 3화음이에요.'},
  minor:{label:'마이너',degrees:['1','♭3','5'],intervals:[0,3,7],explanation:'메이저의 3도를 반음 내린 단3화음이에요.'},
  maj7:{label:'메이저 세븐',degrees:['1','3','5','7'],intervals:[0,4,7,11],explanation:'메이저 3화음에 장7도를 더한 코드예요. maj7과 M7 표기를 함께 사용해요.'},
  '7':{label:'도미넌트 세븐',degrees:['1','3','5','♭7'],intervals:[0,4,7,10],explanation:'메이저 3화음에 단7도를 더한 코드예요. 코드 기호의 7은 여기서 단7도를 뜻해요.'},
  m7:{label:'마이너 세븐',degrees:['1','♭3','5','♭7'],intervals:[0,3,7,10],explanation:'마이너 3화음에 단7도를 더한 코드예요.'}
 };
 const rows=[
 ['C','C','major',['C','E','G'],[-1,3,2,0,1,0],[0,3,2,0,1,0]],
 ['D','D','major',['D','F#','A'],[-1,-1,0,2,3,2],[0,0,0,1,3,2]],
 ['E','E','major',['E','G#','B'],[0,2,2,1,0,0],[0,2,3,1,0,0]],
 ['F','F','major',['F','A','C'],[1,3,3,2,1,1],[1,3,4,2,1,1],[1,0,5]],
 ['G','G','major',['G','B','D'],[3,2,0,0,0,3],[2,1,0,0,0,3]],
 ['A','A','major',['A','C#','E'],[-1,0,2,2,2,0],[0,0,1,2,3,0]],
 ['Am','A','minor',['A','C','E'],[-1,0,2,2,1,0],[0,0,2,3,1,0]],
 ['Bm','B','minor',['B','D','F#'],[-1,2,4,4,3,2],[0,1,3,4,2,1],[2,1,5]],
 ['Dm','D','minor',['D','F','A'],[-1,-1,0,2,3,1],[0,0,0,2,3,1]],
 ['Em','E','minor',['E','G','B'],[0,2,2,0,0,0],[0,2,3,0,0,0]],
 ['Fm','F','minor',['F','Ab','C'],[1,3,3,1,1,1],[1,3,4,1,1,1],[1,0,5]],
 ['Gm','G','minor',['G','Bb','D'],[3,5,5,3,3,3],[1,3,4,1,1,1],[3,0,5]],
 ['Cmaj7','C','maj7',['C','E','G','B'],[-1,3,2,0,0,0],[0,3,2,0,0,0]],
 ['Dmaj7','D','maj7',['D','F#','A','C#'],[-1,-1,0,2,2,2],[0,0,0,1,1,1],[2,3,5]],
 ['Emaj7','E','maj7',['E','G#','B','D#'],[0,2,1,1,0,0],[0,3,1,2,0,0]],
 ['Fmaj7','F','maj7',['F','A','C','E'],[-1,-1,3,2,1,0],[0,0,3,2,1,0]],
 ['Gmaj7','G','maj7',['G','B','D','F#'],[3,2,0,0,0,2],[3,2,0,0,0,1]],
 ['Amaj7','A','maj7',['A','C#','E','G#'],[-1,0,2,1,2,0],[0,0,2,1,3,0]],
 ['C7','C','7',['C','E','G','Bb'],[-1,3,5,3,5,3],[0,1,3,1,4,1],[3,1,5]],
 ['D7','D','7',['D','F#','A','C'],[-1,-1,0,2,1,2],[0,0,0,2,1,3]],
 ['E7','E','7',['E','G#','B','D'],[0,2,0,1,0,0],[0,2,0,1,0,0]],
 ['F7','F','7',['F','A','C','Eb'],[1,3,1,2,1,1],[1,3,1,2,1,1],[1,0,5]],
 ['G7','G','7',['G','B','D','F'],[3,2,0,0,0,1],[3,2,0,0,0,1]],
 ['A7','A','7',['A','C#','E','G'],[-1,0,2,0,2,0],[0,0,2,0,3,0]],
 ['Am7','A','m7',['A','C','E','G'],[-1,0,2,0,1,0],[0,0,2,0,1,0]],
 ['Bm7','B','m7',['B','D','F#','A'],[-1,2,4,2,3,2],[0,1,3,1,2,1],[2,1,5]],
 ['Cm7','C','m7',['C','Eb','G','Bb'],[-1,3,5,3,4,3],[0,1,3,1,2,1],[3,1,5]],
 ['Dm7','D','m7',['D','F','A','C'],[-1,-1,0,2,1,1],[0,0,0,2,1,1],[1,4,5]],
 ['Em7','E','m7',['E','G','B','D'],[0,2,2,0,3,0],[0,1,2,0,3,0]],
 ['Fm7','F','m7',['F','Ab','C','Eb'],[1,3,1,1,1,1],[1,3,1,1,1,1],[1,0,5]],
 ['Gm7','G','m7',['G','Bb','D','F'],[3,5,3,3,3,3],[1,3,1,1,1,1],[3,0,5]]
 ];
 const chords=rows.map(([id,root,type,notes,frets,fingers,barre])=>({id,root,type,notes,frets,fingers,barre}));
 const tuning=[40,45,50,55,59,64],open=['E','A','D','G','B','E'];
 function pitch(note){const base={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[note[0]];return (base+(note.endsWith('#')?1:note.endsWith('b')?-1:0)+12)%12}
 function strings(chord){return chord.frets.map((fret,i)=>{if(fret<0)return {string:6-i,open:open[i],fret,note:null,degree:null};const pc=(tuning[i]+fret)%12,index=chord.notes.findIndex(n=>pitch(n)===pc);return {string:6-i,open:open[i],fret,note:chord.notes[index],degree:types[chord.type].degrees[index]}})}
 function diagram(chord){
  const positive=chord.frets.filter(n=>n>0),base=chord.frets.includes(0)?1:Math.min(...positive),x=i=>50+i*31,y=f=>60+(f-base+.5)*34;
  let svg='<svg class="chord-diagram" viewBox="0 0 260 265" role="img" aria-label="'+chord.id+' 기타 운지. 왼쪽은 6번 줄, 오른쪽은 1번 줄. 손가락 번호를 원 안에 표시합니다."><title>'+chord.id+' 운지</title>';
  for(let i=0;i<6;i++)svg+='<line x1="'+x(i)+'" y1="60" x2="'+x(i)+'" y2="196" stroke="#bac4d5" stroke-width="'+(i<3?2:1.5)+'"/>';
  for(let i=0;i<=4;i++)svg+='<line x1="50" y1="'+(60+i*34)+'" x2="205" y2="'+(60+i*34)+'" stroke="#a7b4c9" stroke-width="'+(i===0&&base===1?5:1.5)+'"/>';
  for(let i=0;i<4;i++)svg+='<text x="28" y="'+(83+i*34)+'" fill="#7b879b" font-size="11" text-anchor="middle">'+(base+i)+'</text>';
  if(chord.barre){const [f,a,b]=chord.barre;svg+='<line x1="'+x(a)+'" y1="'+y(f)+'" x2="'+x(b)+'" y2="'+y(f)+'" stroke="#476be8" stroke-width="19" stroke-linecap="round"/>'}
  strings(chord).forEach((s,i)=>{
   if(s.fret<=0)svg+='<text x="'+x(i)+'" y="39" text-anchor="middle" fill="#798398" font-size="17">'+(s.fret<0?'×':'○')+'</text>';
   else svg+='<circle cx="'+x(i)+'" cy="'+y(s.fret)+'" r="12" fill="'+(s.degree==='1'?'#476be8':'#35445f')+'"/><text x="'+x(i)+'" y="'+(y(s.fret)+4)+'" fill="white" text-anchor="middle" font-size="12" font-weight="600">'+chord.fingers[i]+'</text>';
   svg+='<text x="'+x(i)+'" y="220" text-anchor="middle" fill="'+(s.degree==='1'?'#476be8':'#657087')+'" font-size="12">'+(s.note?s.note.replace('b','♭').replace('#','♯'):'—')+'</text><text x="'+x(i)+'" y="244" text-anchor="middle" fill="#95a0b3" font-size="10">'+(6-i)+'줄</text>';
  });
  return svg+'</svg>';
 }
 return {types,chords,pitch,strings,diagram};
})();
