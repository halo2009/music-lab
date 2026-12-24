const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({});
vm.runInContext(readFileSync('vocal-practice.js','utf8'),context);
vm.runInContext(readFileSync('vocal-training.js','utf8'),context);
vm.runInContext(readFileSync('vocal-science.js','utf8'),context);
const html=vm.runInContext('VocalScience.render()',context);
assert.equal(html.includes('href="#science-'),false,'citations must not trigger SPA hash navigation');
assert.equal(html.includes('data-science-ref'),false,'lesson must not route learners into paper introductions');
assert.equal(html.includes('측정값이 아니에요'),true,'schematic must not imply measured ranges');
const footnotes=html.indexOf('<aside class="science-footnotes');
assert.equal(footnotes>html.indexOf('data-science-practice'),true,'references follow the entire learning content');
assert.equal(html.slice(0,footnotes).includes('<a href="https:'),false,'reading should not require opening external material');
assert.equal(html.slice(0,footnotes).includes('무엇을 했나?'),false,'body must teach concepts rather than introduce papers');
for(const link of html.matchAll(/<a href="https:[^>]+>([^<]+)<\/a>/g)){assert.ok(link.index>footnotes);assert.match(link[1],/영어 원문/)}
assert.equal((html.match(/<aside /g)||[]).length,1);
assert.equal((html.match(/<svg /g)||[]).length,5,'air path, three fold states and vowel comparison');
assert.equal((html.match(/class="voice-visual"/g)||[]).length,3,'three integrated teaching figures');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'SVG descriptions and markers need unique IDs');
for(const m of html.matchAll(/aria-labelledby="([^"]+)"/g))for(const id of m[1].split(' '))assert.ok(ids.includes(id),'accessible title must resolve');
for(const m of html.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(m[1]),'SVG arrow marker must resolve');
assert.equal(/<img|<iframe|<video|<audio/.test(html),false,'figures have no external media dependency');
const stack=[];for(const m of html.matchAll(/<\/?([a-z][a-z0-9]*)(?:\s[^<>]*?)?\/?>/gi)){
 const tag=m[1].toLowerCase();if(m[0].startsWith('</'))assert.equal(stack.pop(),tag,'balanced lesson and SVG nesting');
 else if(!m[0].endsWith('/>')&&!['br','img','input','hr','meta','link'].includes(tag))stack.push(tag);
}assert.equal(stack.length,0);
const index=readFileSync('index.html','utf8'),worker=readFileSync('sw.js','utf8'),workflow=readFileSync('.github/workflows/pages.yml','utf8');
assert.equal(index.indexOf('src="./vocal-science.js"')<index.indexOf('src="./app.js"'),true);
assert.equal(worker.includes("'./vocal-science.js'"),true,'lesson must be available offline');
assert.match(workflow,/cp .*vocal-science\.js/,'deployment must include lesson');
assert.equal(worker.includes("'./vocal-training.js'"),true,'new units must be cached offline');
assert.match(workflow,/cp .*vocal-training\.js/);
assert.ok(index.indexOf('src="./vocal-training.js"')<index.indexOf('src="./vocal-science.js"'));
assert.ok(index.indexOf('src="./vocal-practice.js"')<index.indexOf('src="./vocal-training.js"'));
assert.equal(worker.includes("'./vocal-practice.js'"),true);
assert.match(workflow,/cp .*vocal-practice\.js/);
const templates=JSON.parse(vm.runInContext('JSON.stringify(VocalPractice.guides.map(g=>VocalPractice.template(g.id)))',context));
assert.equal(templates.length,8);
for(const t of templates){assert.ok(t.title.length<=150);assert.ok(t.detail.length<=1000,'full instructions must fit task storage');assert.ok(t.detail.includes('\n1. '));assert.ok(t.detail.includes('주의:'))}
assert.equal(vm.runInContext("VocalPractice.template('unknown')",context),null);
const patterns=JSON.parse(vm.runInContext('JSON.stringify(VocalPatterns.items.map(p=>({id:p.id,route:p.route,template:VocalPatterns.template(p.id)})))',context));
assert.equal(patterns.length,8);
for(const [id,vowel] of [['a','아'],['e','에'],['i','이'],['o','오'],['u','우']]){
 const actual=JSON.parse(vm.runInContext("JSON.stringify(VocalPatterns.items.find(p=>p.id==='vowel-"+id+"'))",context));
 assert.deepEqual(actual.vowels,Array(5).fill(vowel),'each drill keeps one vowel throughout');
 assert.deepEqual(actual.route,[1,2,3,2,1]);
 assert.ok(actual.name.startsWith(vowel));
}
assert.equal(vm.runInContext("VocalPatterns.items.some(p=>p.id==='vowels'||p.id==='vowel-round')",context),false,'remove combined vowel-switch drills');
assert.deepEqual(patterns.find(p=>p.id==='up').route,[1,2,3]);
assert.deepEqual(patterns.find(p=>p.id==='down').route,[3,2,1]);
assert.deepEqual(patterns.find(p=>p.id==='round').route,[1,2,3,2,1]);
for(const p of patterns){assert.ok(p.template.title.length<=150);assert.ok(p.template.detail.length<=1000);assert.ok(p.template.detail.includes('분량:'))}
assert.equal(vm.runInContext("VocalPatterns.template('unknown')",context),null);
for(const unit of ['pressure','methods']){
 const output=vm.runInContext("scienceUnit='"+unit+"';VocalScience.render()",context);
 assert.ok(output.includes('data-science-unit="'+unit+'" aria-pressed="true"'));
 assert.equal((output.match(/id="science-title"/g)||[]).length,1,'exactly one lesson rendered');
 const notes=output.indexOf('<aside class="science-footnotes');
 assert.ok(notes>output.indexOf('data-science-practice'));
 assert.equal(output.slice(0,notes).includes('<a href="https:'),false,'external sources stay in footnotes');
 const unitIds=[...output.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(unitIds).size,unitIds.length);
 for(const m of output.matchAll(/aria-labelledby="([^"]+)"/g))for(const id of m[1].split(' '))assert.ok(unitIds.includes(id));
 const tags=[];for(const m of output.matchAll(/<\/?([a-z][a-z0-9]*)(?:\s[^<>]*?)?\/?>/gi)){const t=m[1].toLowerCase();if(m[0].startsWith('</'))assert.equal(tags.pop(),t);else if(!m[0].endsWith('/>')&&!['br','img','input','hr','meta','link'].includes(t))tags.push(t)}assert.equal(tags.length,0);
 if(unit==='pressure')assert.equal((output.match(/<svg /g)||[]).length,2);
 if(unit==='methods'){
  assert.equal((output.match(/class="method-card"/g)||[]).length,8);
  assert.equal((output.match(/class="practice-guide"/g)||[]).length,8);
  assert.equal((output.match(/data-vocal-practice=/g)||[]).length,8);
  assert.equal((output.match(/class="pattern-card"/g)||[]).length,8);
  assert.equal((output.match(/data-vocal-pattern=/g)||[]).length,8);
 }
}
console.log('Science packaging checks passed: citations, offline dependency, script order and deployment.');
