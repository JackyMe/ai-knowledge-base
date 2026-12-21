/* Exercise the field directory through the same links readers use. */
const assert=require('node:assert/strict');
const { chromium, firefox, webkit }=require('playwright');
const spec=require('../content/learning-guides/codex-fields.json');
const base=(process.env.SITE_BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const engine=process.env.LAYOUT_BROWSER||'chromium';
const programs={chromium,firefox,webkit};
const fieldId=key=>'config-field-'+String(spec.fields[key].id).padStart(3,'0');
const credentials=fieldId('model_providers.<id>.requires_openai_auth');
const variable=fieldId('model_providers.<id>.env_key');
const widthId=fieldId('tui.max_conversation_width');
const visibleCards='.config-field:visible';
const topic=suffix=>base+'/topics/codex-guide'+suffix+'.html';
const reader=suffix=>base+'/read/codex-config-reference'+suffix+'.html';
const languages=['','.en','.ja','.ko'];

async function seeField(page,id) {
  const item=page.locator('#'+id);
  await item.waitFor({state:'visible'});
  await page.waitForFunction(id=>{
    const card=document.getElementById(id);
    const top=card.getBoundingClientRect().top;
    return top>=document.querySelector('.topbar').getBoundingClientRect().bottom-1 && top<390;
  },id);
  assert.equal(new URL(page.url()).hash,'#'+id);
}
async function checkLayout(page,label) {
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert(overflow<3,label+' overflow: '+overflow);
}
async function filters(page,suffix,standalone) {
  const url=standalone?reader(suffix):topic(suffix)+'#config-reference';
  await page.goto(url);
  const input=page.locator('#configSearch'), clear=page.locator('#configClear');
  await input.waitFor({state:'visible'});
  assert.equal(await page.locator('.config-field').count(),Object.keys(spec.fields).length);
  assert.equal(await page.locator('#configGroups details[open]').count(),0);
  await checkLayout(page,url);
  await page.locator('#reference-permissions summary').click();
  await input.fill('tui.max_conversation_width');
  assert.equal(await page.locator(visibleCards).count(),1);
  assert.equal(await page.locator(visibleCards).first().getAttribute('id'),widthId);
  await input.press('Escape');
  assert.equal(await page.locator('#configGroups details[open]').count(),1);
  assert.equal(await page.locator('#reference-permissions').getAttribute('open'),'');
  await input.fill('model_providers.demo.env_key');
  assert.equal(await page.locator(visibleCards).first().getAttribute('id'),variable);
  await input.fill('model_providers.gcp.base_url');
  assert.equal(await page.locator(visibleCards).count(),1);
  assert.equal(await page.locator(visibleCards).first().getAttribute('id'),fieldId('model_providers.gcp.base_url'));
  await input.fill('unknown_missing_99');
  assert.equal(await page.locator(visibleCards).count(),0);
  assert.equal(await page.locator('#configCount').innerText(),await page.locator('#configCount').getAttribute('data-empty'));
  await input.fill('tools.view_image');
  assert(await page.locator('#config-field-286').isVisible());
  await page.locator('#config-field-286 a').click();
  await seeField(page,fieldId('features.view_image'));
  assert.equal(await input.inputValue(),'');
  await page.locator('[data-new]').click();
  assert.equal(await page.locator(visibleCards).count(),41);
  await input.fill('max_conversation_width');
  assert.equal(await page.locator(visibleCards).count(),1);
  await clear.click();
  assert.equal(await page.locator('[data-new]').getAttribute('aria-pressed'),'false');
  await page.locator('#config-try summary').click();
  assert.match(await page.locator('#config-try .language-toml').textContent(),/max_conversation_width = 96/);
  await checkLayout(page,url);
  await input.fill('requires_openai_auth');
  await input.press('Enter');
  await seeField(page,credentials);
  await page.reload();
  await seeField(page,credentials);
  await page.locator('.field-directory details').evaluateAll(blocks=>blocks.forEach(el=>el.open=true));
  for (const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:844});
    await checkLayout(page,url+'@'+width);
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto((standalone?reader(suffix):topic(suffix))+'#schema-paths-27');
  await page.locator('#schema-paths-27 dl').waitFor();
}
async function main(){
  const browser=await programs[engine].launch({executablePath:engine==='chromium'?process.env.CHROME_EXECUTABLE:undefined});
  try {
    const options={viewport:{width:390,height:844},colorScheme:'dark',reducedMotion:'reduce'};
    const errors=[];
    const page=await browser.newPage(options);
    page.setDefaultTimeout(8000);
    page.on('pageerror',e=>errors.push([page.url(),String(e)]));
    // An edit made on the first frame must supersede the pending fragment restore.
    await page.goto(topic('')+'#'+credentials,{waitUntil:'domcontentloaded'});
    await page.evaluate(async()=>{
      const input=document.getElementById('configSearch');
      input.focus();
      input.value='tui.max_conversation_width';
      input.dispatchEvent(new Event('input',{bubbles:true}));
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    });
    assert.equal(await page.locator('#configSearch').inputValue(),'tui.max_conversation_width');
    await page.locator('#configSearch').press('Enter');
    await seeField(page,widthId);
    // Visiting a new fragment in the same document intentionally keeps the filter.
    await page.goto(base+'/index.html');
    for(const suffix of languages){
      for(const solo of [false,true])await filters(page,suffix,solo);
      await page.goto(base+'/index'+suffix+'.html');
      await page.locator('#q').focus();
      await page.waitForFunction(()=>typeof CONTENT_INDEX!=='undefined');
      await page.locator('#q').fill('requires_openai_auth');
      const hit=page.locator('.res').first();
      assert.equal(await hit.getAttribute('href'),'topics/codex-guide'+suffix+'.html#'+credentials);
      await hit.click();await seeField(page,credentials);
      if(suffix===''){
        await page.locator('.guide-languages summary').click();
        await page.locator('.guide-languages a[hreflang="en"]').click();
        await page.waitForURL(topic('.en')+'#'+credentials);
      } else {
        await page.locator('.lang-switcher [data-lang="zh"]').click();
        await page.waitForURL(topic('')+'#'+credentials);
      }
      await seeField(page,credentials);
      await page.goto(reader(suffix)+'#'+widthId);
      await seeField(page,widthId);
      await page.locator('.topbar [hreflang="'+(suffix?'zh':'en')+'"]').click();
      await page.waitForURL(reader(suffix?'':'.en')+'#'+widthId);
      await seeField(page,widthId);
      console.log(engine,suffix||'zh','PASS fields, filters, migration, restart, links and languages');
    }
    await page.goto(topic('')+'#course-finder');
    await page.locator('#guideSearch').fill('tui.max_conversation_width');
    assert.equal(await page.locator('#guideSearchResults a').first().getAttribute('href'),'#'+widthId);
    await page.locator('#guideSearch').press('Enter');
    await seeField(page,widthId);
    const plain=await browser.newPage({...options,javaScriptEnabled:false});
    for(const suffix of languages){
      await plain.goto(reader(suffix));
      assert(await plain.locator('#configSearch').isHidden());
      await plain.locator('#reference-provider summary').click();
      assert(await plain.locator('#'+variable).isVisible());
      await checkLayout(plain,suffix+' no script');
    }
    assert.deepEqual(errors,[]);
    console.log(engine,'PASS 32 expanded reference layouts, current and archived links and static fallback');
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
