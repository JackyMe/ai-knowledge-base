/* Browser checks for the rebuilt courses. Requires local server + Playwright. */
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium,firefox,webkit}=require('playwright');
const engine=process.env.LAYOUT_BROWSER||'chromium';
(async()=>{
 const root=path.join(__dirname,'..');
 const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,...(engine==='chromium' && process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
 const ctx=await browser.newContext({reducedMotion:'reduce'}),page=await ctx.newPage();
 const errors=[],failures=[];let layouts=0,lessons=0;
 page.on('pageerror',e=>errors.push(String(e)));
 const base=process.env.SITE_BASE_URL||'http://127.0.0.1:4173';
 for(const slug of ['codex','claude-code']){
  const data=JSON.parse(fs.readFileSync(path.join(root,'content/learning-guides',slug+'.json')));
  lessons+=data.chapters.length;
  const url=base+'/topics/'+slug+'-guide.html';
  await page.goto(url,{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('section').count(),data.chapters.length);
  assert.equal(new URL(page.url()).hash,'','Opening the course must not insert a scroll anchor');
  assert.equal(await page.evaluate(()=>scrollY),0,'Course landing should start at its introduction');
  assert.equal(await page.locator('.task-entrances a').count(),6);
  assert.equal(await page.locator('.course-map>div').count(),8);
  await page.locator('.guide-languages summary').click();
  assert.equal(await page.locator('.guide-languages a:visible').count(),3);
  await page.locator('.guide-languages a[hreflang="en"]').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  await page.locator('.lang-switcher [data-lang="zh"]').click();
  await page.waitForURL(current=>current.pathname.endsWith('/'+slug+'-guide.html'));
  await page.goto(url);
  await page.locator('#guideSearch').fill('401');
  const hit=page.locator('#guideSearchResults a').filter({hasText:'切换第三方模型'}).first();
  await hit.waitFor({state:'visible'});
  await hit.click();
  assert.equal(await page.evaluate(()=>curPage),'third-party-models');
  assert(await page.locator('#third-party-models details[open]').count()>0,'Result must reveal collapsed reference');
  await page.reload();
  assert.equal(await page.evaluate(()=>curPage),'third-party-models');
  assert(await page.locator('#third-party-models details[open]').count()>0,'Deep link must survive reload');
  await page.locator('#third-party-models .lesson-wayfinding a[href="#course-finder"]').click();
  await page.locator('#guideSearch').fill('no-such-topic-987654321');
  assert.match(await page.locator('#guideSearchStatus').innerText(),/没有找到/);
  await page.locator('#clearGuideSearch').click();
  assert(await page.locator('#guideSearchResults').isHidden());
  await page.goto(url+'#third-party-models');
  const stepLink=page.locator('#third-party-models .lesson-toc a').filter({hasText:slug==='codex'?'保存两个配置文件':'输入 Key，启动 DeepSeek 会话'}).first();
  await stepLink.click();
  assert.match(new URL(page.url()).hash,/third-party-models--part-/);
  await page.goBack();
  assert.equal(new URL(page.url()).hash,'#third-party-models');
  for(const width of [390,768,1440]){
   await page.setViewportSize({width,height:940});
   for(const chapter of data.chapters){
    await page.evaluate(id=>showPage(id,null,'none'),chapter.id);
    const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,visibleSections:[...document.querySelectorAll('section')].filter(el=>el.getClientRects().length).length,topOverflow:[...document.querySelectorAll('.topbar a,.topbar button')].filter(x=>x.getClientRects().length).some(x=>{const r=x.getBoundingClientRect();return r.right>innerWidth+2||r.left< -2})}));
    if(state.overflow||state.topOverflow||state.visibleSections!==1)failures.push({slug,width,id:chapter.id,...state});layouts++;
    if(chapter.id==='third-party-models'){
     assert.equal(await page.locator('#third-party-models .walkthrough-step').count(),5);
     const folds=page.locator('#third-party-models details');
     assert(await folds.count()>0);
     await folds.evaluateAll(nodes=>nodes.forEach(node=>node.open=true));
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'Expanded model reference must fit viewport');
     await folds.evaluateAll(nodes=>nodes.forEach(node=>node.open=false));
    }
   }
  }
  await page.setViewportSize({width:1440,height:940});
  await page.goto(url+'#account-switch');
  assert.equal(await page.evaluate(()=>curPage),'account-switch');
  const checkbox=page.locator('[data-lesson="account-switch"]');await checkbox.check();
  assert.match(await page.locator('#courseProgress').innerText(),/^1 \/ /);
  await page.reload();assert(await checkbox.isChecked());await checkbox.uncheck();
  // Browser navigation and historic aliases must reveal their owning chapter.
  await page.locator('.sidebar a[href="#setup"]').click();await page.goBack();assert.equal(await page.evaluate(()=>curPage),'account-switch');
  const old=slug==='codex'?'config-login':'pitfalls';
  await page.goto(url+'#'+old);
  assert.equal(await page.evaluate(()=>curPage),slug==='codex'?'account-switch':'troubleshooting');
  await page.locator('#themeToggle').click();assert(await page.locator('html').evaluate(el=>el.classList.contains('dark')));
  const color=await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor);assert.notEqual(color,'rgb(251, 252, 249)');
  await page.locator('#themeToggle').click();
  await page.setViewportSize({width:390,height:844});await page.locator('#menuBtn').click();assert.equal(await page.locator('#menuBtn').getAttribute('aria-expanded'),'true');
  await page.locator('.sidebar a[href="#setup"]').click();assert.equal(await page.locator('#menuBtn').getAttribute('aria-expanded'),'false');
  assert.equal(await page.evaluate(()=>curPage),'setup');
  await page.goto(url);
  await page.locator('#guideSearch').fill('Kimi');
  const kimi=page.locator('#guideSearchResults a').first();
  assert.match(await kimi.innerText(),/切换第三方模型/,'Specific model reference should rank ahead of course introduction');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
  await kimi.click();
  assert.equal(await page.evaluate(()=>curPage),'third-party-models');
  assert(await page.locator('#third-party-models details[open]').count()>0);
  await page.setViewportSize({width:1440,height:1000});await page.goto(url);
  if(process.env.GUIDE_SCREENSHOTS){fs.mkdirSync(process.env.GUIDE_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.GUIDE_SCREENSHOTS,slug+'-desktop.png'),fullPage:true});await page.setViewportSize({width:390,height:844});await page.goto(url+'#account-switch');await page.screenshot({path:path.join(process.env.GUIDE_SCREENSHOTS,slug+'-mobile.png'),fullPage:true});}
 }
 // Storage-denied environments must remain readable and usable, without crashes.
 const denied=await browser.newContext();await denied.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new DOMException('Denied','SecurityError')};Storage.prototype.setItem=()=>{throw new DOMException('Denied','SecurityError')}});
 const blocked=await denied.newPage();blocked.on('pageerror',e=>errors.push(String(e)));await blocked.goto(base+'/topics/codex-guide.html#setup');await blocked.locator('[data-lesson="setup"]').check();assert.match(await blocked.locator('#courseProgress').innerText(),/本次会话/);
 // Future visitors must see a stale-content notice, not a freshly reset date.
 const published=await browser.newPage();
 await published.goto(base+'/topics/codex-guide.html#whats-new');
 const reviewed=await published.locator('[data-reviewed]').getAttribute('data-reviewed');
 assert.match(reviewed,/^\d{4}-\d{2}-\d{2}$/);
 const later=Date.parse(reviewed+'T00:00:00+08:00')+45*86400000;
 const future=await browser.newContext();
 await future.addInitScript(now=>{Date.now=()=>now},later);
 const fp=await future.newPage();
 await fp.goto(base+'/topics/codex-guide.html#whats-new');
 assert.match(await fp.locator('[data-reviewed]').innerText(),/距今 45 天/);
 const report={engine,courses:2,lessons,layouts,failures,errors,checks:['task entrances and complete learning map','full-text search including collapsed content','search result deep links survive reload','empty search and reset','chapter navigation and back','chapter isolation','mobile and desktop overflow','deep links and historic aliases','browser back','progress persistence','mobile menu','dark mode','blocked storage','stale-content warning']};
 if(process.env.GUIDE_REPORT)fs.writeFileSync(process.env.GUIDE_REPORT,JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));await browser.close();if(failures.length||errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
