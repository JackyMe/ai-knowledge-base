/* Static lessons must remain readable without a network or script execution. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {chromium, firefox, webkit} = require('playwright');
const engine = process.env.LAYOUT_BROWSER || 'chromium';
const base = process.env.SITE_BASE_URL || 'http://127.0.0.1:4173';
const directory = path.resolve(__dirname,'../topics/docker');
const lessons = fs.readdirSync(directory).filter(name => name.endsWith('.html'));
const targets = new Map();

for (const name of lessons) {
  const html = fs.readFileSync(path.join(directory, name), 'utf8');
  assert.doesNotMatch(html, /(?:import\s+mermaid|mermaid\.min\.|class="(?:language-)?mermaid(?:-box)?")/, name);
  const count = (html.match(/<figure class="docker-diagram /g) || []).length;
  assert.equal(html.includes('docker-diagrams.css'), count > 0, name);
  if (count) targets.set(name, count);
}
for (const lang of ['en', 'ja', 'ko']) {
  const diagrams = [...targets].filter(([name]) => name.endsWith('.'+lang+'.html'));
  assert.equal(diagrams.length,22, lang);
  assert.equal(diagrams.reduce((total,[,n])=>total+n,0),23,lang);
}

async function inspect(page, file, width, count) {
  await page.setViewportSize({width,height:880});
  const figures = page.locator('figure.docker-diagram');
  assert.equal(await figures.count(),count,file);
  const errors = await figures.evaluateAll(nodes => nodes.flatMap(node => {
    const issues = [];
    const title = document.getElementById(node.getAttribute('aria-labelledby'));
    if (!title || !node.contains(title) || title.tagName!=='FIGCAPTION' || !title.textContent.trim()) issues.push('caption');
    if (!node.querySelector('a[href^="https://docs.docker.com/"]')) issues.push('reference');
    if (node.querySelector('pre, button, iframe, svg')) issues.push('unintended code, script or copy control');
    const steps = Array.from(node.querySelectorAll('li'));
    if (steps.length<2 || !steps.every(step=>step.querySelector('strong')?.textContent.trim() && step.querySelector('span:last-child')?.textContent.trim())) issues.push('missing labels');
    if (/[\uFFFD]|\bflowchart (?:TD|LR|BT)\b|sequenceDiagram|classDef /.test(node.textContent)) issues.push('invalid or raw markup');
    for (const part of [node, ...node.querySelectorAll('figcaption, ol, ul, li, li>div, p')]) {
      const rect=part.getBoundingClientRect();
      if (!rect.width || rect.left< -2 || rect.right>innerWidth+2 || part.scrollWidth>part.clientWidth+2) issues.push('size of '+part.tagName);
    }
    if (getComputedStyle(node).containerName!=='docker-diagram') issues.push('stylesheet');
    return issues;
  }));
  assert.deepEqual(errors,[],file+' '+width+'px');
}

async function main() {
  const browser=await ({chromium,firefox,webkit})[engine].launch({executablePath:engine==='chromium'?process.env.CHROME_EXECUTABLE:undefined});
  let checked=0;
  try {
    for(const offline of [false,true]) {
      const page=await browser.newPage({javaScriptEnabled:!offline, colorScheme:offline?'light':'dark',reducedMotion:'reduce'});
      page.setDefaultTimeout(7500);
      const errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      page.on('response',response=>{if(response.status()>=400)errors.push(response.status()+' '+response.url());});
      await page.route(/^https?:\/\//, route=>{
        if (!offline && new URL(route.request().url()).origin===new URL(base).origin) return route.continue();
        errors.push('external request '+route.request().url());
        return route.abort();
      });
      for (const [file,count] of targets) {
        const url=offline?pathToFileURL(path.join(directory,file)).href:base+'/topics/docker/'+file;
        await page.goto(url);
        for (const width of offline?[320,1440]:[390,768,1440]) {
          await inspect(page, file, width, count);
          checked+=count;
        }
      }
      await page.close();
      assert.deepEqual(errors,[]);
    }
  } finally { await browser.close(); }
  console.log('PASS',engine,lessons.length,'Docker lessons,',targets.size,'illustrated lessons,',checked,'diagram layouts with dark and offline checks');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
