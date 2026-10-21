/* Browser regression checks. NODE_PATH may point to an existing Playwright installation. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.SITE_BASE_URL||'http://127.0.0.1:4173';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
 const page=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',error=>errors.push(String(error)));
 for(const suffix of ['', '.en','.ja','.ko']){
  await page.goto(`${base}/topics/codex-guide${suffix}.html#setup`);
  const initial=await page.evaluate(()=>history.length);
  await page.locator('.sidebar a[href="#config-provider"]').click();
  await page.locator('.sidebar a[href="#config-login"]').click();
  assert.equal(await page.evaluate(()=>history.length),initial+2);
  await page.goBack();await page.waitForFunction(()=>document.querySelector('#config-provider').checkVisibility());
  await page.goBack();await page.waitForFunction(()=>document.querySelector('#setup').checkVisibility());
  await page.goForward();await page.waitForFunction(()=>document.querySelector('#config-provider').checkVisibility());
  assert.equal(await page.evaluate(()=>history.length),initial+2);
  await page.locator('.chapter-navigation summary').click();
  assert.equal(await page.locator('.chapter-map a').count(),23);
  await page.locator('.chapter-map a[href="#config-reference"]').click();
  assert(await page.locator('#config-reference').isVisible());
  assert.equal(await page.locator('.chapter-navigation details').getAttribute('open'),null);
  await page.locator('#sideFilter').fill('no-matching-chapter-987654');
  assert((await page.locator('.chapter-filter-status').innerText()).length>2);
  await page.locator('#sideFilter').fill('');
  await page.locator('.kbtn').click();await page.locator('.palette input').fill('MCP');
  assert(await page.locator('.palette [role="option"]').count()>0);
  await page.keyboard.press('ArrowDown');assert(await page.locator('.palette input').getAttribute('aria-activedescendant'));
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.closest('.palette')!==null),true);
  await page.keyboard.press('Escape');assert(await page.locator('.kbtn').evaluate(el=>el===document.activeElement));
  await page.goto(`${base}/index${suffix}.html`);
  const card=page.locator('.topic').filter({has:page.locator(`h3 a[href="topics/codex-guide${suffix}.html"]`)});
  await card.locator('summary').click();assert.equal(await card.locator('.chapter-group').count(),4);
  await page.locator('#tabs button').nth(1).click();
  await page.locator('#q').fill('requires_openai_auth');
  const result=page.locator('.res[href*="#config-field-"]').first();await result.waitFor();
  await result.click();await page.goBack();
  await page.waitForFunction(()=>document.querySelector('#q')?.value==='requires_openai_auth');
  assert(await page.locator('.res[href*="#config-field-"]').count()>0);
  assert.match(page.url(),/category=1/);
  await page.locator('#clearSearch').click();assert(!page.url().includes('q='));
  assert(await page.locator('#browse').isVisible());
 }
 // Core navigation is also used outside the two guides.
 await page.goto(`${base}/topics/ops-basics.html`);
 await page.locator('.sidebar a[href="#stage2"]').click();await page.locator('.sidebar a[href="#stage3"]').click();
 await page.goBack();assert(await page.locator('#stage2').isVisible());
 await page.goto(`${base}/topics/codex-guide.html#config-examples`);
 await page.locator('section:not(.page-hidden) pre').first().focus();await page.keyboard.press('ArrowRight');assert.match(page.url(),/#config-examples$/);
 await page.setViewportSize({width:390,height:844});await page.locator('.chapter-navigation summary').click();await page.locator('.chapter-map a[href="#config-login"]').click();
 assert(await page.locator('#config-login').isVisible());assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.screenshot({path:'/tmp/ai-doc-navigation-mobile.png'});
 await page.setViewportSize({width:1440,height:960});await page.locator('.chapter-navigation summary').click();await page.screenshot({path:'/tmp/ai-doc-navigation-desktop.png'});
 assert.deepEqual(errors,[]);await browser.close();
 console.log('PASS: four-language chapter history, chapter maps, search restoration, empty filters, palette focus, mobile navigation and code keyboard boundaries');
})().catch(error=>{console.error(error);process.exit(1)});
