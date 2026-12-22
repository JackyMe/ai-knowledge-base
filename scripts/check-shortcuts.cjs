/* Run from the repository root on a local preview. No product, account or real clipboard. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL}=require('node:url');
const { chromium, firefox, webkit } = require('playwright');
const base=(process.env.SITE_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const engine=process.env.LAYOUT_BROWSER||'chromium';
const languages=['','.en','.ja','.ko'];
const tools=['codex','claude-code','antigravity','copilot','grok-build','opencode','kimi','trae'];
const counts=Object.fromEntries(tools.map(tool=>[tool,require('../content/shortcuts/'+tool+'.json').items.length]));
const total=Object.values(counts).reduce((n,x)=>n+x,0);
const url=(ext='',suffix='')=>base+'/topics/shortcuts'+ext+'.html'+suffix;
const home=(ext='')=>base+'/index'+ext+'.html';
const visible='.entry:visible';
const errors=[];
function listen(page){
  page.setDefaultTimeout(8000);
  page.on('pageerror',e=>errors.push(page.url()+' '+e));
  page.on('response',res=>{if(res.status()>=400&&res.url().startsWith(base))errors.push(res.status()+' '+res.url());});
}
async function start(page,where){
  await page.goto(where,{waitUntil:'load'});
  await page.locator('body.ready').waitFor();
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
}
async function layout(page,name,checkTop=false){
  const result=await page.evaluate(()=>{
    const controls=[...document.querySelectorAll('.topbar a,.topbar button,.controls select,.entry:not([hidden]) summary .action')];
    const horizontal=controls.filter(n=>{
      const r=n.getBoundingClientRect();
      return r.width>0&&(r.left< -2||r.right>innerWidth+2);
    }).map(n=>n.outerHTML.slice(0,90));
    return {w:document.documentElement.scrollWidth-innerWidth,y:scrollY,horizontal:horizontal.slice(0,4)};
  });
  assert(!result.horizontal.length&&result.w<3&&(!checkTop||result.y<6),name+' '+JSON.stringify(result));
}
async function checkOpen(page,id){
  const el=page.locator('#'+id+' details[open]');
  await el.waitFor();
  await page.waitForFunction(id=>{
    const rect=document.getElementById(id).getBoundingClientRect();
    return rect.top>=document.querySelector('header').getBoundingClientRect().bottom-2 && rect.top<innerHeight-100;
  },id);
  assert.equal(new URL(page.url()).hash,'#'+id);
  assert(await el.locator('.src a').count());
  assert(await el.locator('.owner').isVisible());
}
async function homeSearch(page,ext){
  await page.goto(home(ext));
  const h=page.locator('.desk-promo');
  assert((await h.textContent()).includes(String(total)));
  await h.click();
  await page.waitForURL(url(ext));
  assert.equal(await page.locator(visible).count(),40);
  await page.goBack();
  await page.locator('#q').focus();
  await page.waitForFunction(()=>typeof CONTENT_INDEX!=='undefined');
  const probes=[
    ['Claude /buddy','claude-code-buddy'], ['Codex /btw','codex-side'], ['/resume-codex','grok-build-resume-codex'],
    ['Antigravity /rewind','antigravity-rewind'], ['/pet','codex-pet'],
    ['Cursor','grok-build'], ['TRAE','trae'], ['OpenCode','opencode'],
    ['GitHub Copilot CLI','copilot'], ['Kimi Code CLI','kimi'], ['Gemini CLI','antigravity-migrate'],
    ['Ctrl + K','compare','?task=ctrlk'], ['Ctrl + O','compare','?task=ctrlo']
  ];
  if(!ext)probes.push(['Claude 桌面快捷键','claude-code','?kind=key&surface=desktop'],['继续昨天的任务','compare','?task=resume'],['Codex 隐藏彩蛋','gems','?tool=codex'],
    ['Codex 快捷键','codex','?kind=key'],['Claude Code 常用命令','claude-code'],
    ['Antigravity 快捷键','antigravity','?kind=key'], ['双击 Esc','codex-rewind'],
    ['Codex /help','codex-slash-list'],['Claude Code /radio','claude-code-radio'],
    ['怎么撤销','compare','?task=undo'],['Antigravity agentview','antigravity-agent-view']);
  for(const [query,hash,param=''] of probes){
    await page.fill('#q',query);
    const got=await page.locator('#results .res').first().getAttribute('href');
    assert.equal(got,'topics/shortcuts'+ext+'.html'+param+'#'+hash,query+' -> '+got);
  }
  await page.fill('#q','Claude /buddy');
  await page.press('#q','Enter');
  await checkOpen(page,'claude-code-buddy');
  assert.equal(await page.locator('#claude-code-buddy .copy').count(),0);
  await page.goBack();
  await page.locator('.res').first().waitFor();
  assert.equal(await page.locator('#q').inputValue(),'Claude /buddy');
  console.log(engine,ext||'zh','PASS',probes.length,'home queries, deep link, browser back');
}
async function entryPoints(page,ext){
  for(const [slug,chapter,tool] of [['codex-guide','commands','codex'],['claude-code-guide','commands','claude-code'],
    ['antigravity-usage','sec3','antigravity'],['grok-ecosystem-guide','ch3-1','grok-build']]){
    const guide=base+'/topics/'+slug+ext+'.html';
    await page.goto(guide+'#'+chapter);
    await page.locator('#'+chapter+' .desk-links a').first().click();
    await page.waitForURL(url(ext,'#'+tool));
    assert.equal(await page.locator(visible).count(),counts[tool]);
    if(ext||!slug.endsWith('-guide')||tool==='grok-build')continue;
    await page.goto(guide+'#course-finder');
    const term=tool==='codex'?'/pet':'/buddy';
    const target=tool==='codex'?'codex-pet':'claude-code-buddy';
    await page.fill('#guideSearch',term);
    assert.equal(await page.locator('#guideSearchResults a').first().getAttribute('href'),'shortcuts.html#'+target);
    await page.press('#guideSearch','Enter');
    await checkOpen(page,target);
  }
  console.log(engine,ext||'zh','PASS course navigation and direct command links');
}
async function panels(page,ext){
  await page.setViewportSize({width:1340,height:850});
  await start(page,url(ext));
  const choice=(key)=>page.locator('[data-mode="'+key+'"]');
  assert.equal(await page.locator('#all>section:visible').count(),8);
  await page.click('.starter summary');
  assert.equal(await page.locator('.starter li code').count(),8);
  await page.click('.starter a[href="#codex-shortcuts"]');
  await checkOpen(page,'codex-shortcuts');
  await page.goBack();
  assert.equal(await page.locator(visible).count(),40);
  await choice('all').click();
  assert.equal(await page.locator(visible).count(),total);
  if(!ext){
    await page.click('#toggleList');
    assert.equal(await page.locator('.entry details[open]').count(),total);
    await layout(page,'every entry expanded');
    await page.click('#toggleList');
    assert.equal(await page.locator('.entry details[open]').count(),0);
  }
  for(const tool of tools){
    await page.locator('.sidebar a[href="#'+tool+'"]').click();
    assert.equal(await page.locator(visible).count(),counts[tool],tool);
    assert.equal(new URL(page.url()).hash,'#'+tool);
  }
  await choice('daily').click();
  assert.equal(await page.locator(visible).count(),40);
  await page.press('body','/');
  assert(await page.locator('#q').evaluate(el=>document.activeElement===el));
  const tests=[
    ['Codex /btw','codex-side'],['Claude Code /btw','claude-code-btw'],
    ['CC /radio','claude-code-radio'],['agy /grill-me','antigravity-grill-me'],
    ['Codex /pet','codex-pet'],['/powerup','claude-code-powerup'],['Ctrl + R','codex-history'],
    ['ctrl+shift+p','codex-desktop-commands'],['Codex F7','codex-draft-undo'],['Esc Esc','codex-rewind'],
    ['Codex /persistent','codex-persistent'],['OpenCode /undo','opencode-undo'],
    ['Kimi /btw','kimi-btw'],['TRAE /side','trae-side'],['Cursor /resume-codex','grok-build-resume-codex'],
    ['GitHub Copilot /rubber-duck','copilot-rubber-duck'],['Claude --resume','claude-code-resume'],
  ];
  for(const [term,id] of tests){
    await page.fill('#q',term);
    assert.equal(await page.locator(visible).first().getAttribute('id'),id,term);
  }
  await page.fill('#q','/pet');
  await page.press('#q','ArrowDown');
  await page.press('#q','ArrowDown');
  await page.press('#q','Enter');
  await checkOpen(page,'codex-desktop-pet');
  await page.reload();
  await checkOpen(page,'codex-desktop-pet');
  assert.equal(await page.locator(visible).count(),2);
  await page.goBack();
  assert.equal(await page.locator('#q').inputValue(),'/pet');
  await page.fill('#q','<img src=x onerror="alert(1)">');
  assert(await page.locator('#empty').isVisible());
  assert.equal(await page.locator('.workspace img').count(),0);
  await page.press('#q','Escape');
  await page.selectOption('#surface','ide');
  await page.selectOption('#kind','key');
  assert(await page.locator(visible).count());
  assert(!await page.locator('.entry:visible:not([data-type=key])').count());
  await page.selectOption('#platform','win');
  assert.equal(await page.locator('#claude-code-ide-focus .win:visible').innerText(),'Alt + Y');
  await page.selectOption('#platform','mac');
  assert.equal(await page.locator('#claude-code-ide-focus .mac:visible').innerText(),'⌘ + Esc');
  await page.selectOption('#goal','input');
  await page.reload();
  assert.equal(await page.inputValue('#goal'),'input');
  assert.equal(await page.inputValue('#surface'),'ide');
  assert.equal(await page.inputValue('#kind'),'key');
  await page.click('#reset');
  assert.equal(await page.locator(visible).count(),total);
  await choice('compare').click();
  assert(await page.locator('#antigravity-rewind .comparison[data-scope=both]').isVisible());
  assert(await page.locator('#codex-rewind .comparison[data-scope=talk]').isVisible());
  const cfg=await page.evaluate(()=>JSON.parse(document.querySelector('#desk-strings').textContent));
  for(const [task,group] of Object.entries(cfg.comparison)){
    await page.click('[data-compare="'+task+'"]');
    const shown=await page.locator(visible).evaluateAll(els=>els.map(el=>el.id));
    assert.deepEqual(shown,Object.keys(group),task);
  }
  await page.click('[data-compare=ctrlk]');
  assert(await page.locator('#antigravity-quick-approve .comparison[data-scope=warn]').isVisible());
  assert(await page.locator('#antigravity-find-chat .win').isVisible());
  await page.click('#toggleList');
  assert.equal(await page.locator('details[open] .how:visible').count(),Object.keys(cfg.comparison.ctrlk).length);
  assert.equal(new URL(page.url()).hash,'#compare');
  await page.click('#toggleList');
  assert.equal(await page.locator('details[open] .how:visible').count(),0);
  await choice('gems').click();
  assert.equal(await page.locator(visible).count(),cfg.play.length);
  assert(await page.locator('#claude-code-buddy .limited').isVisible());
  await page.click('[data-gems=tips]');
  assert(await page.locator(visible).count()>120);
  await page.click('[data-gems=field]');
  assert.equal(await page.locator('#all>section:visible').count(),8);
  assert(await page.locator('.starter').isHidden());
  await page.click('[data-gems=random]');
  const id=new URL(page.url()).hash.slice(1);
  await checkOpen(page,id);
  assert(await page.locator('#'+id).evaluate(e=>e.dataset.origin!=='official'));
  await page.goBack();
  assert.equal(new URL(page.url()).hash,'#gems');
  await choice('lab').click();
  assert(await page.locator('#lab').isVisible());
  await page.click('#starBook');
  assert.equal(await page.locator('#books li.hit').count(),2);
  await page.click('#fixBooks');
  assert.deepEqual(await page.locator('#books li.hit').evaluateAll(els=>els.map(el=>el.dataset.no)),['37']);
  await page.click('#flipBooks');
  assert.equal(await page.locator('#books li').first().getAttribute('data-no'),'37');
  assert.equal(await page.locator('#books li.hit').count(),1);
  await page.click('#starBook');
  assert.equal(await page.locator('#books li.hit').count(),0);
  for(const tool of tools.slice(0,3)){
    await page.click('[data-lab="'+tool+'"]');
    assert.equal(await page.locator('[data-lab-ref="'+tool+'"]:visible').count(),3);
    assert.equal(await page.locator('#lab .lab-refs a:visible').count(),3);
  }
  await page.click('#lab .exercise summary');
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('a[download="book.cjs"]')]);
  assert.equal(fs.readFileSync(await download.path(),'utf8'),fs.readFileSync(path.resolve(__dirname,'../assets/downloads/book.cjs'),'utf8'));
  await page.click('[data-lab-ref="antigravity"][href$="-btw"]');
  await checkOpen(page,'antigravity-btw');
  console.log(engine,ext||'zh','PASS',tests.length,'in-page queries, filters, comparison, gems, practice and download');
}
async function saved(page){
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.sample=t;}}});
  });
  await start(page,url('','?q=codex%20%2Fpet#codex-pet'));
  await page.click('#codex-pet [data-copy=action]');
  assert.equal(await page.evaluate(()=>window.sample),'/pet');
  await page.click('#codex-pet [data-copy=link]');
  assert.equal(await page.evaluate(()=>window.sample),url('','#codex-pet'));
  await page.click('#codex-pet .star');
  await page.fill('#q','Claude /plan');
  await page.click('#claude-code-plan summary');
  await page.click('#claude-code-plan .try .copy');
  assert.match(await page.evaluate(()=>window.sample),/^\/plan /);
  await page.click('#claude-code-plan .star');
  await page.click('[data-mode=favorites]');
  assert.equal(await page.locator(visible).count(),2);
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('#download')]);
  const md=fs.readFileSync(await download.path(),'utf8');
  assert(md.includes('#codex-pet')&&md.includes('#claude-code-plan')&&!md.includes('?q='),md.slice(0,190));
  await page.reload();
  assert.equal(await page.locator(visible).count(),2);
  await page.click('[data-lang=en]');
  await page.waitForURL(url('.en','#favorites'));
  assert.equal(await page.locator(visible).count(),2);
  await page.click('#claude-code-plan .star');
  assert.equal(await page.locator(visible).count(),1);
  await page.click('.logo');
  await page.click('#saved summary');
  assert.equal(await page.locator('#saved a').first().getAttribute('href'),'topics/shortcuts.en.html#favorites');
  await page.click('#saved a');
  await page.click('#codex-pet .star');
  assert(await page.locator('#empty').isVisible());
  await page.click('#again');
  assert.equal(await page.locator(visible).count(),40);
  for(const [index,ext] of languages.entries()){
    await start(page,url(ext,'#claude-code-buddy'));
    await checkOpen(page,'claude-code-buddy');
    await page.click('[data-lang="'+['en','ja','ko','zh'][index]+'"]');
    await page.waitForURL(url(languages[(index+1)%4],'#claude-code-buddy'));
    await checkOpen(page,'claude-code-buddy');
  }
  console.log(engine,'PASS copied strings, isolated share links, downloads, cross-language bookmarks and anchors');
}
async function narrow(page,ext){
  for(const width of [320,390,768]){
    await page.setViewportSize({width,height:844});
    await start(page,url(ext,'?task=ctrlk#compare'));
    await layout(page,ext+' comparison '+width,true);
    if(width<761)await page.selectOption('#compareChoice','undo');else await page.click('[data-compare=undo]');
    assert(await page.locator('#antigravity-rewind').isVisible());
    await page.click('[data-mode=daily]');
    await page.selectOption('#tool','claude-code');
    assert.equal(await page.locator(visible).count(),counts['claude-code']);
    await page.click('[data-mode=gems]');
    await page.click('#claude-code-buddy summary');
    await page.click('#themeToggle');
    await layout(page,'gems '+width);
    await page.click('[data-mode=lab]');
    await page.click('#lab .exercise summary');
    await layout(page,'lab '+width);
    await start(page,url(ext,'#antigravity-voice'));
    await checkOpen(page,'antigravity-voice');
    await layout(page,'link '+width);
    await page.click('#top');
    await page.click('[data-mode=all]');
    await page.selectOption('#tool','');
    assert.equal(await page.locator(visible).count(),total);
  }
  console.log(engine,ext||'zh','PASS phone, tablet, deep links, dark mode, filters');
}
async function directFile(browser){
  const page=await browser.newPage({viewport:{width:390,height:820}});
  listen(page);
  const where=pathToFileURL(path.resolve(__dirname,'../topics/shortcuts.html')).href+'#lab';
  await start(page,where);
  await page.click('#lab .exercise summary');
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('a[download="book.cjs"]')]);
  assert.equal(file.suggestedFilename(),'book.cjs');
  assert.equal(fs.readFileSync(await file.path(),'utf8'),fs.readFileSync(path.resolve(__dirname,'../assets/downloads/book.cjs'),'utf8'));
  assert.equal(page.url(),where);
  await page.click('[data-mode=daily]');
  await page.fill('#q','/pet');
  await page.press('#q','Enter');
  await checkOpen(page,'codex-pet');
  await page.close();
  console.log(engine,'PASS file URL, byte-identical exercise download, finder and deep link');
}
async function fallback(browser){
  const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:800}});
  listen(plain);
  for(const l of languages){
    await plain.goto(url(l,'#antigravity-rewind'));
    assert.equal(await plain.locator(visible).count(),total);
    await plain.click('#antigravity-rewind summary');
    assert(await plain.locator('#antigravity-rewind .check').isVisible());
    assert.equal(await plain.locator('.js-only:visible').count(),0);
    await layout(plain,'plain '+l);
  }
  await plain.close();
  const blocked=await browser.newPage({viewport:{width:390,height:850}});
  listen(blocked);
  await blocked.addInitScript(()=>{
    Object.defineProperty(Storage.prototype,'setItem',{value:()=>{throw new Error('disabled');}});
    Object.defineProperty(navigator,'clipboard',{value:null});
    Date.prototype.toISOString=()=> '2027-01-04T00:00:00.000Z';
  });
  await start(blocked,url('','#claude-code-buddy'));
  assert(await blocked.locator('#claude-code-buddy.expired').isVisible());
  assert.match(await blocked.textContent('#claude-code-buddy .limited'),/结束/);
  await blocked.click('#claude-code-buddy .star');
  assert.match(await blocked.textContent('#notice'),/本机浏览器/);
  await blocked.click('#top');
  await blocked.click('[data-mode=favorites]');
  assert.equal(await blocked.locator(visible).count(),1);
  await blocked.click('#claude-code-buddy summary');
  await blocked.click('#claude-code-buddy [data-copy=link]');
  assert(await blocked.locator('#manual').isVisible());
  assert.equal(await blocked.inputValue('#manualText'),url('','#claude-code-buddy'));
  await blocked.close();
  console.log(engine,'PASS no JavaScript, unavailable storage, expired campaign, manual clipboard fallback');
}
async function main(){
  const browser=await ({chromium,firefox,webkit}[engine]).launch({
    executablePath:engine==='chromium'?process.env.CHROME_EXECUTABLE:undefined,headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1340,height:850},reducedMotion:'reduce'});
    listen(page);
    for(const lang of languages){
      await homeSearch(page,lang);
      await entryPoints(page,lang);
      await panels(page,lang);
    }
    await saved(page);
    for(const lang of languages)await narrow(page,lang);
    await fallback(browser);
    await directFile(browser);
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
