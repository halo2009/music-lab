const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({});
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
const index=readFileSync('index.html','utf8'),worker=readFileSync('sw.js','utf8'),workflow=readFileSync('.github/workflows/pages.yml','utf8');
assert.equal(index.indexOf('src="./vocal-science.js"')<index.indexOf('src="./app.js"'),true);
assert.equal(worker.includes("'./vocal-science.js'"),true,'lesson must be available offline');
assert.match(workflow,/cp .*vocal-science\.js/,'deployment must include lesson');
console.log('Science packaging checks passed: citations, offline dependency, script order and deployment.');
