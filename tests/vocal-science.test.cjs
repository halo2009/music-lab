const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({});
vm.runInContext(readFileSync('vocal-science.js','utf8'),context);
const html=vm.runInContext('VocalScience.render()',context);
assert.equal(html.includes('href="#science-'),false,'citations must not trigger SPA hash navigation');
for(const ref of ['1','2']){
 assert.equal(html.includes('data-science-ref="'+ref+'"'),true);
 assert.equal(html.includes('id="science-ref-'+ref+'"'),true);
}
assert.equal(html.includes('측정값이 아니에요'),true,'schematic must not imply measured ranges');
// Non-Korean bibliography and external links are optional, never the default reading path.
for(const block of html.matchAll(/<p lang="en">.*?<\/p>/gs)){
 const prefix=html.slice(0,block.index);
 assert.equal(prefix.lastIndexOf('<details>')>prefix.lastIndexOf('</details>'),true,'English bibliography must be inside an optional disclosure');
}
for(const link of html.matchAll(/<a href="https:[^>]+>([^<]+)<\/a>/g))assert.match(link[1],/영어 원문/);
for(const id of ['science-ref-3','science-ref-4'])assert.equal(html.includes('id="'+id+'"'),true);
assert.equal(html.includes('논문 전체 번역은 아니에요'),true,'original Korean explanation must not be mislabeled as a complete translation');
const index=readFileSync('index.html','utf8'),worker=readFileSync('sw.js','utf8'),workflow=readFileSync('.github/workflows/pages.yml','utf8');
assert.equal(index.indexOf('src="./vocal-science.js"')<index.indexOf('src="./app.js"'),true);
assert.equal(worker.includes("'./vocal-science.js'"),true,'lesson must be available offline');
assert.match(workflow,/cp .*vocal-science\.js/,'deployment must include lesson');
console.log('Science packaging checks passed: citations, offline dependency, script order and deployment.');
