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
const index=readFileSync('index.html','utf8'),worker=readFileSync('sw.js','utf8'),workflow=readFileSync('.github/workflows/pages.yml','utf8');
assert.equal(index.indexOf('src="./vocal-science.js"')<index.indexOf('src="./app.js"'),true);
assert.equal(worker.includes("'./vocal-science.js'"),true,'lesson must be available offline');
assert.match(workflow,/cp .*vocal-science\.js/,'deployment must include lesson');
console.log('Science packaging checks passed: citations, offline dependency, script order and deployment.');
