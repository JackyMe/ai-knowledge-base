/* Run with SITE_BASE_URL and LAYOUT_BROWSER, from an HTTP preview. */
const assert = require('node:assert/strict');
const { chromium, firefox, webkit } = require('playwright');
const base = (process.env.SITE_BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const engine = process.env.LAYOUT_BROWSER || 'chromium';
const type = { chromium, firefox, webkit }[engine];
const languages = ['', '.en', '.ja', '.ko'];
const routes = {
  start:'map overview writing principles cases',
  report:'clean metrics feedback charts slides review',
  research:'intro ch2-2 ch2-1 ch5-1',
  code:'setup first-task feature-workflow bug-workflow tool-stack',
  design:'cases scenarios components ios-web verify',
  fix:'overview diagnose cases reset',
  ship:'intro production-sops stage4 stage5',
  practice:'roles spec reproduce grade handoff reuse'
};
const queries = {
  'skydrive':'codex-guide#skydive', 'Codex怎么开启语音':'codex-guide#skydive',
  'Skydive 怎么关闭':'codex-guide#skydive', 'Claude Code /voice':'claude-code-guide#voice-dictation',
  'Quick write':'claude-code-guide#quick-write', 'codex dots':'codex-guide#dots',
  'Codex GPT-6.3 Astra':'codex-guide#model-cost','手机上使用codex':'codex-guide#remote-work',
  '我刚装了codex，命令找不到怎么办':'codex-guide#setup','codex配置文件在哪':'codex-guide#config-auth',
  'Claude Code 配置文件不生效':'claude-code-guide#config-debug','claude code 401':'env-auth-clinic#claude-er',
  '如何用 Claude Code 切换账号？':'claude-code-guide#account-switch','codex 如何切换账号':'codex-guide#account-switch',
  '怎么让Codex用deepseek':'codex-guide#third-party-models','codex 用 kimi':'codex-guide#third-party-models--part-9',
  'codex openrouter':'codex-guide#third-party-models--part-10','Claude 怎么用 Kimi':'claude-code-guide#third-party-models',
  '如何把 Figma 交给 Codex':'codex-guide#design-workflow','AGENTS.md':'codex-guide#project-rules',
  '怎么写一个好的prompt':'prompt-context-engineering#templates','为什么两个百分比不能直接平均':'workshop#metrics',
  '怎么把表格做成PPT':'workshop#slides','Excel 怎么去掉重复的行':'workshop#clean',
  '怎么比较两个方案':'workshop#decision','怎么判断 AI 在瞎编':'workshop#sources',
  '海报文字错了':'gpt-image-guide#text-rendering', '安卓 ANR':'android-crash-anr#anr',
  'Gemini Helium':'google-ai-ecosystem#ch1-1','Docker 端口映射':'docker/10-lifecycle-cmds',
  '一周复习计划':'workshop#study','升级后怎么回退':'toolchain-changelog#method',
};
const start = (suffix='')=>base+'/index'+suffix+'.html';

async function search(page) {
  await page.goto(start());
  const q=page.locator('#q');
  await q.focus();
  await page.waitForFunction(()=>typeof CONTENT_INDEX!=='undefined');
  for(const [query,expect] of Object.entries(queries)) {
    await q.fill(query);
    const first=await page.locator('.res').first().getAttribute('href',{timeout:1800});
    assert(first.replace(/^topics\//,'').replace('.html','').startsWith(expect),query+' -> '+first);
  }
  for(const value of ['codex 这条配置不存在xxx897','<img src=x onerror=alert(3)>']) {
    await q.fill(value);
    assert.equal(await page.locator('.res').count(),0);
    assert.equal(await page.locator('#results img').count(),0);
  }
  await q.fill('codex 用 kimi');
  await q.press('Enter');
  await page.locator('#third-party-models--part-9').waitFor();
  assert(await page.locator('#third-party-models details[open]').count()>0);
  await page.goBack();
  assert.equal(await q.inputValue(),'codex 用 kimi');
  await q.fill('skydrive');
  await q.press('Enter');
  await page.locator('#skydive').waitFor();
  assert((await page.locator('#skydive .lesson-content').boundingBox()).y<430);
  await page.locator('#skydive .lesson-toc button').click();
  await page.locator('#skydive .lesson-toc a[href="#skydive-cli"]').click();
  await page.waitForURL(u=>u.hash==='#skydive-cli');
  await page.waitForFunction(()=>document.getElementById('skydive-cli').getBoundingClientRect().top<400);
  await page.locator('.chapter-tools button').first().click();
  await page.reload();
  assert.equal(await page.locator('.chapter-tools button').first().getAttribute('aria-pressed'),'true');
  await page.goto(start());
  await page.locator('#saved summary').click();
  assert.equal(await page.locator('#saved a').first().getAttribute('href'),'topics/codex-guide.html#skydive');
  await page.locator('#saved button').first().click();
  assert(await page.locator('#saved').isHidden());
}

async function throughProjects(page, suffix) {
  const home=start(suffix);
  await page.goto(home);
  await page.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.startsWith('pkb-')||k.startsWith('learning-guide-v2:'))localStorage.removeItem(k);});
  for(const [key,sequence] of Object.entries(routes)) {
    const anchors=sequence.split(' ');
    const choice=page.locator('[data-route="'+key+'"]');
    await choice.click();
    const expected=await page.locator('.route-plan li a').evaluateAll(links=>links.map(link=>link.href));
    assert.deepEqual(expected.map(u=>new URL(u).hash.slice(1)),anchors);
    await page.locator('#selectedRoute .route-start').click();
    for(const [index,anchor] of anchors.entries()) {
      await page.waitForURL(expected[index]);
      const section=page.locator('section#'+anchor);
      await section.waitFor();
      const toggle=page.locator('.learning-path-nav button');
      await toggle.waitFor();
      assert.equal(await page.locator('.wrap > section:visible').count(),1,expected[index]);
      assert(await page.locator('.pager').isHidden(),expected[index]);
      assert.equal(await toggle.getAttribute('aria-pressed'),'false');
      if (key==='design') assert(await section.locator('[href*="travel-cup.html"]').count());
      if (key==='report' && anchor==='metrics') {
        assert((await section.locator('caption').first().boundingBox()).width>160);
        assert((await section.locator('.calculator').boundingBox()).y<920);
      }
      if (key==='research' && anchor==='ch5-1') {
        const board=section.locator('.evidence-board');
        const rows=board.locator('[data-task]:visible');
        await board.locator('[data-filter="confirmed"]').click();
        assert.equal(await rows.count(),2);
        await board.locator('[type="search"]').fill('no-such-task-8342');
        assert.equal(await rows.count(),0);
        await board.locator('[data-clear]').click();
        assert.equal(await rows.count(),2);
        await board.locator('[type="checkbox"]').check();
        assert.equal(await rows.count(),3);
        await board.locator('[type="checkbox"]').uncheck();
        assert.equal(await rows.count(),2);
      }
      if(key==='practice' && anchor==='grade') {
        const form=page.locator('.grade-lab');
        for (const input of await form.locator('input[value="pass"]').all()) await input.check();
        await form.locator('[type="submit"]').click();
        assert.equal(await form.locator('[aria-invalid=true]').count(),3);
        for(const radio of (await form.locator('input[value="fail"]').all()).slice(1))await radio.check();
        await form.locator('[type="submit"]').click();
        assert.equal(await form.locator('output').innerText(),await form.getAttribute('data-right'));
        await form.locator('[type="reset"]').click();
        assert.equal(await form.locator('input:checked').count(),0);
      }
      await toggle.click();
      assert.equal(await toggle.getAttribute('aria-pressed'),'true');
      if(index===0 && key==='start'){
        await page.reload();
        assert.equal(await toggle.getAttribute('aria-pressed'),'true');
        await toggle.click();
        assert.equal(await toggle.getAttribute('aria-pressed'),'false');
        await toggle.click();
        await page.locator('.learning-path-nav a').first().click();
        await page.locator('#selectedRoute li.complete').waitFor();
        assert.equal(await page.locator('.route-start').getAttribute('href'),expected[1]);
        await page.locator('.route-start').click();
      } else await page.locator('.learning-path-nav a').last().click();
    }
    await page.locator('[data-route="'+key+'"][aria-pressed="true"]').waitFor();
    assert.equal(await page.locator('#selectedRoute li.complete').count(),anchors.length);
  }
}
async function behavior(page) {
  await page.goto(base+'/topics/workshop.html?route=invalid#metrics');
  await page.locator('.pager').waitFor();
  await page.goto(base+'/topics/workshop.html?route=report#metrics');
  await page.locator('.learning-path-nav button').waitFor();
  await page.keyboard.press('ArrowRight');
  await page.waitForURL(u=>u.hash==='#feedback');
  await page.locator('.learning-path-nav button').waitFor();
  await page.keyboard.press('ArrowLeft');
  await page.waitForURL(u=>u.hash==='#metrics');
  await page.locator('.chapter-navigation summary').click();
  await page.locator('.chapter-map a[href="#email"]').click();
  await page.locator('.pager').waitFor();
  assert(await page.locator('.learning-path-nav').isHidden());
  await page.locator('.path-context a').last().click();
  await page.locator('#metrics').waitFor();
  await page.goto(base+'/topics/codex-guide.html?route=code#first-task');
  const codeStep=page.locator('.learning-path-nav button');
  await codeStep.waitFor();
  assert(await page.locator('[data-lesson="first-task"]').isChecked());
  await codeStep.click();
  assert(!(await page.locator('[data-lesson="first-task"]').isChecked()));
  await page.locator('.guide-languages summary').click();
  await page.locator('.guide-languages [hreflang=en]').click();
  await page.waitForURL(u=>u.search==='?route=code' && u.hash==='#first-task');
  await page.locator('.learning-path-nav button').waitFor();
  assert.equal(await codeStep.getAttribute('aria-pressed'),'false');
  await codeStep.click();
  await page.locator('.lang-switcher [data-lang=zh]').click();
  await page.locator('.learning-path-nav button').waitFor();
  assert.equal(new URL(page.url()).search,'?route=code');
  assert(await page.locator('[data-lesson="first-task"]').isChecked());
  await page.goto(base+'/404.html');
  await page.fill('input[name=q]','skydrive');
  await page.locator('form[role=search] button').click();
  await page.locator('#results .res').first().waitFor();
  await page.waitForFunction(()=>typeof CONTENT_INDEX!=='undefined');
  assert.match(await page.locator('#results .res').first().getAttribute('href'),/codex-guide.html#skydive/);
  for(const slug of ['codex','claude-code']) {
    for(const variant of ['topics/'+slug+'-guide.html#third-party-models','read/'+slug+'-third-party-models.html']) {
      await page.goto(base+'/'+variant);
      const links=page.locator('.provider-jump a');
      assert.equal(await links.count(),4);
      await links.nth(1).click();
      await page.waitForURL(u=>u.hash==='#third-party-models--part-10');
      await page.locator('#third-party-models--part-10').waitFor();
      assert(await page.locator('#third-party-models--part-10').evaluate(el=>el.closest('details')?.open===true));
      await page.reload();
      await page.locator('#third-party-models--part-10').waitFor();
    }
  }
  await page.goto(base+'/topics/pencil-claude-code-best-practices.html#prompts');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText: async text=>{window.copied=text;}}}));
  const prompt=page.locator('#prompts .prompt-box').first();
  await prompt.locator('button.copy-btn').click();
  assert.equal(await page.evaluate(()=>window.copied),await prompt.locator('code').textContent());
  await page.goto(base+'/assets/downloads/travel-cup.html');
  const counters=()=>page.locator('.summary b').allTextContents();
  await page.locator('#mode').selectOption('fail');
  await page.locator('#add').click();
  await page.locator('#message.error').waitFor();
  assert.deepEqual(await counters(),['3','0','1']);
  await page.locator('#add').click();
  await page.waitForFunction(()=>document.querySelector('#count').textContent==='1');
  assert.deepEqual(await counters(),['2','1','2']);
  await page.locator('#mode').selectOption('slow');
  await page.locator('#add').dblclick();
  await page.waitForFunction(()=>document.querySelector('#count').textContent==='1');
  assert.deepEqual(await counters(),['2','1','1']);
  await page.locator('#mode').selectOption('empty');
  assert(await page.locator('#add').isDisabled());
}
async function readingList(ctx){
  const books=await ctx.newPage();
  for(const [language,remove] of Object.entries({zh:'删除',en:'Remove',ja:'削除',ko:'삭제'})){
    const path=base+'/assets/downloads/reading-list.html?lang='+language;
    await books.goto(path);
    await books.evaluate(()=>localStorage.removeItem('ai-workshop.reading-list.v1'));
    await books.reload();
    for(let i=0;i<2;i++){
      await books.locator('#book').fill('Moon');
      await books.locator('#book').press('Enter');
    }
    const rows=books.locator('#list li');
    assert.equal(await rows.count(),2);
    await rows.first().locator('input').check();
    await books.locator('#variant').click();
    await books.locator('[data-mode="unread"]').click();
    assert.equal(await rows.count(),1);
    assert.equal(await rows.locator('button').textContent(),remove);
    await rows.locator('button').click();
    assert.equal(await rows.count(),0);
    await books.locator('#empty button').click();
    await books.locator('[data-mode="read"]').click();
    assert.equal(await rows.count(),1);
    await books.reload();
    assert.equal(await books.locator('[data-mode="all"]').getAttribute('aria-pressed'),'true');
    assert(await rows.locator('input').isChecked());
    assert.equal(await rows.locator('span').textContent(),'Moon');
    assert.equal(await books.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await books.locator('#variant').click();
    assert.equal(await rows.count(),1);
    assert(await rows.locator('input').isChecked());
    await books.evaluate(()=>localStorage.setItem('ai-workshop.reading-list.v1','bad data'));
    await books.reload();
    assert(await books.locator('#warning').isVisible());
    await books.locator('#book').fill('<b>local</b>');
    await books.locator('#book').press('Enter');
    assert.equal(await books.locator('#list b').count(),0);
    assert.equal(await books.evaluate(()=>localStorage.getItem('ai-workshop.reading-list.v1')),'bad data');
  }
  await books.close();
}


async function main(){
 const browser=await type.launch({executablePath:engine==='chromium'?process.env.CHROME_EXECUTABLE:undefined});
 try {
   const errors=[];
   const ctx=await browser.newContext({reducedMotion:'reduce',viewport:{width:390,height:844},colorScheme:'dark'});
   ctx.setDefaultTimeout(11000);
   const page=await ctx.newPage();
   page.on('pageerror',error=>errors.push([page.url(),String(error)]));
   await search(page);
   console.log(engine,'PASS',Object.keys(queries).length,'top results, typos, empty results, folded answers, bookmarks');
   if(!process.env.SEARCH_ONLY){
     await readingList(ctx);
     for (const locale of languages) {
       await throughProjects(page,locale);
       console.log(engine,locale||'zh','PASS',Object.keys(routes).length,'complete learning paths');
     }
     await behavior(page);
     const staticContext=await browser.newContext({javaScriptEnabled:false, viewport:{width:390,height:844}});
     const doc=await staticContext.newPage();
     for (const suffix of languages){
       await doc.goto(start(suffix));
       const guides=await doc.locator('#reference a').evaluateAll(items=>items.map(a=>a.href));
       assert.equal(guides.length,6);
       assert.equal(await doc.locator('#grid article').count(),20);
       for(const path of guides){
         await doc.goto(path);
         assert(await doc.locator('article h1').isVisible());
         assert(await doc.locator('.ref-body a[href^="https://"]').count());
         await doc.locator('.course-back').click();
         const hash=new URL(doc.url()).hash;
         assert(await doc.locator(hash).isVisible(),doc.url());
       }
     }
     const restricted=await browser.newContext();
     await restricted.addInitScript(()=>{
       for (const key of ['getItem','setItem','removeItem']) Storage.prototype[key]=()=>{throw new DOMException('Denied','SecurityError');};
     });
     const temp=await restricted.newPage();
     temp.on('pageerror',e=>errors.push(String(e)));
     await temp.goto(base+'/topics/workshop.html?route=report#clean');
     await temp.locator('.learning-path-nav button').click();
     assert.match(await temp.locator('.learning-path-nav small').textContent(),/离开此页/);
     await temp.locator('.chapter-tools button').first().click();
     assert.match(await temp.locator('.chapter-navigation small').textContent(),/离开此页/);
   }
   assert.deepEqual(errors,[]);
   console.log(engine,'PASS reader journeys');
 } finally {await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
