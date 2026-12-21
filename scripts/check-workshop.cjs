/* Run against the preview server. Tests use the same links and inputs readers use. */
const assert = require('node:assert/strict');
const { chromium, firefox, webkit } = require('playwright');
const base = process.env.SITE_BASE_URL || 'http://127.0.0.1:4173';
const engine = process.env.LAYOUT_BROWSER || 'chromium';

async function staticAndDelayed(browser) {
  // No scripts, a missing workbook bundle, and a slow bundle must all present
  // complete, native HTML. Only the enhanced version should expose controls.
  const fs = require('node:fs');
  const path = require('node:path');
  for (const mode of ['disabled', 'failed', 'delayed']) {
    const page = await browser.newPage({
      javaScriptEnabled: mode !== 'disabled', reducedMotion:'reduce',
      viewport: {width:320,height:844}, colorScheme: mode === 'failed' ? 'dark' : 'light'
    });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    let hold;
    if (mode === 'failed') await page.route('**/assets/js/workshop.js', route => route.abort());
    if (mode === 'delayed') await page.route('**/assets/js/workshop.js', async route => {
      await hold;
      await route.continue();
    });
    try {
      for(const suffix of ['', '.en', '.ja', '.ko']) {
        const lang = suffix.slice(1) || 'zh';
        const lessons = JSON.parse(fs.readFileSync(path.join(__dirname,'../content/workshop',lang+'.json'),'utf8'));
        const url = base + '/topics/workshop' + suffix + '.html';
        let release;
        hold = new Promise(resolve => { release=resolve; });
        try {
          await page.goto(url + '#metrics', {waitUntil:mode==='delayed'?'commit':'load'});
          await page.locator('#metrics .comparison').waitFor();
          assert.deepEqual(await page.locator('.comparison strong').allTextContents(), ['56%', '65%']);
          assert.deepEqual(await page.locator('.comparison small').allTextContents(), ['28 ÷ 50','(8 ÷ 10 + 20 ÷ 40) ÷ 2']);
          assert.equal(await page.locator('.calculator input:enabled, .chart-switch input:enabled, .project-steps input:enabled, .quiz button').count(),0);
          assert.equal(await page.locator('.step-evidence [data-reason]:not([hidden])').count(),4);
          assert.deepEqual(await page.locator('[data-reason] b').evaluateAll(items => items.map(el=>parseInt(el.textContent,10))), [54,53,51,50]);
          assert.deepEqual(await page.locator('[data-chart]:not([hidden]) .attendance-bar strong').allTextContents(),['8','20','80%','50%']);
          assert.equal(await page.locator('details.quiz-review[open]').count(),0);
          assert.equal(await page.locator('.quiz .explanation:visible').count(),0);
          assert.equal(await page.locator('.quiz-review').count(),11);
          for (const lesson of lessons) {
            const quiz = page.locator('#'+lesson.id+' .quiz');
            assert.deepEqual(await quiz.locator('li').allTextContents(),lesson.answers);
            assert.equal(await quiz.locator('.explanation').textContent(),lesson.feedback);
            assert.equal(await quiz.locator('.quiz-solution strong').textContent(),
              'AB'[lesson.correct]+' · '+lesson.answers[lesson.correct]);
          }
          await page.locator('#metrics .quiz-review summary').press('Enter');
          await page.locator('#metrics .explanation').waitFor();
          assert(await page.locator('#metrics .explanation').isVisible());
          if (mode === 'disabled') {
            assert.equal(await page.locator('.workshop-static [hreflang]').count(),3);
            await page.locator('.workshop-static summary').click();
            assert.equal(await page.locator('.workshop-static details a:visible').count(),11);
            await page.locator('.workshop-static a[href="#clean"]').click();
            assert.equal(new URL(page.url()).hash,'#clean');
            await page.locator('.all-records summary').press('Enter');
            await page.locator('.all-records[open] tbody tr').first().waitFor();
            assert.equal(await page.locator('.all-records tbody tr:visible').count(),54);
            assert.equal(await page.locator('[data-reason]:visible').count(),4);
            assert.equal(await page.locator('[data-chart]:visible').count(),2);
            for(const lesson of lessons) {
              if(lesson.id !== 'metrics') await page.locator('#'+lesson.id+' .quiz-review summary').press('Enter');
            }
            assert.equal(await page.locator('.quiz .explanation:visible').count(),11);
            for (const width of [320,390,768,1440]) {
              await page.setViewportSize({width,height:844});
              assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2), lang+' static overflow '+width);
            }
            await page.setViewportSize({width:320,height:844});
          } else if (mode === 'failed') {
            await page.locator('#sidebar a[href="#charts"]').evaluate(a=>a.click());
            assert.equal(await page.locator('[data-chart]:visible').count(),2);
            await page.locator('#sidebar a[href="#clean"]').evaluate(a=>a.click());
            assert.equal(await page.locator('[data-reason]:visible').count(),4);
          }
          release();
          if (mode === 'delayed') {
            await page.waitForLoadState('domcontentloaded');
            await page.locator('#metrics .quiz button').first().waitFor();
            assert.equal(await page.locator('.quiz button').count(),22);
            assert.equal(await page.locator('.quiz-review').count(),0);
            assert.equal(await page.locator('.quiz .explanation:not([hidden])').count(),1);
            assert.equal(await page.locator('.quiz-solution').count(),1);
            assert(await page.locator('#metrics .quiz-solution').isVisible());
            assert(await page.locator('#metrics .explanation').isVisible());
            await page.locator('#metrics input[type=number]').nth(1).fill('5');
            assert.deepEqual(await page.locator('.comparison strong').allTextContents(),['50%','50%']);
            assert.deepEqual(await page.locator('.comparison small').allTextContents(),['25 ÷ 50','(5 ÷ 10 + 20 ÷ 40) ÷ 2']);
          }
        } finally { release(); }
      }
    } finally { await page.close(); }
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,mode,'workshop scripts in four languages');
  }
}

async function main() {
  const browserType = {chromium, firefox, webkit}[engine];
  const executablePath = engine === 'chromium' ? process.env.CHROME_EXECUTABLE : undefined;
  const browser = await browserType.launch({executablePath});
  try {
    await staticAndDelayed(browser);
    const page = await browser.newPage({viewport:{width:390,height:844}, reducedMotion:'reduce'});
    const errors = [];
    page.setDefaultTimeout(8000);
    page.on('pageerror', error => errors.push(String(error)));
    for (const suffix of ['', '.en', '.ja', '.ko']) {
      await page.goto(base + '/index' + suffix + '.html');
      await page.locator('[data-route="report"]').click();
      await page.locator('.route-plan a').first().click();
      await page.locator('#clean .download-data').waitFor();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('#clean .download-data').click()
      ]);
      const csv = require('node:fs').readFileSync(await download.path(), 'utf8').trim();
      assert.equal(csv.split('\n').length,8);
      assert((await page.locator('#clean pre code').first().textContent()).includes(csv));
      await page.locator('.learning-path-nav a').last().click();
      const calculator = page.locator('#metrics .calculator');
      await calculator.waitFor();
      await page.waitForLoadState('domcontentloaded');
      assert.equal(await page.locator('.quiz-review, .quiz-solution').count(),0);
      assert.equal(await page.locator('.quiz .explanation:not([hidden])').count(),0);
      const rates = calculator.locator('.comparison strong');
      assert.deepEqual(await rates.allTextContents(), ['56%', '65%']);
      await calculator.locator('input').nth(1).fill('12');
      assert.deepEqual(await rates.allTextContents(), ['—', '—']);
      await calculator.locator('input').nth(1).fill('5');
      assert.deepEqual(await rates.allTextContents(), ['50%', '50%']);
      await calculator.locator('[type="reset"]').click();
      await page.waitForFunction(() => document.querySelector('.comparison strong').textContent === '56%');
      await page.locator('#metrics .answer-key summary').click();
      assert(await page.locator('#metrics .worked-result').isVisible());
      await page.locator('#metrics .quiz button').last().click();
      assert(await page.locator('#metrics .explanation').isVisible());
      await page.locator('#metrics .quiz button').first().click();
      assert(await page.evaluate(() => document.querySelector('#metrics .quiz [role=status]').textContent === document.body.dataset.right));
      await page.reload();
      await page.locator('.learning-path-nav a').first().click();
      await page.locator('[data-route="report"][aria-pressed="true"]').waitFor();
      await page.locator('[data-route="start"]').click();
      await page.locator('.route-plan a').first().click();
      await page.locator('.learning-path-nav a').last().click();
      await page.waitForURL('**/prompt-context-engineering'+suffix+'.html?route=start#overview');
    }
    await page.goto(base+'/index.html');
    await page.locator('#q').focus();
    await page.waitForFunction(() => typeof CONTENT_INDEX !== 'undefined');
    for (const [query, expected] of [
      ['清洗表格','workshop.html#clean'],['如何写周报','ai-leverage-guide.html#writing'],
      ['怎么做网页','codex-guide.html#first-task'],['写邮件','workshop.html#email'],
      ['提示词模板','prompt-context-engineering.html#templates']
    ]) {
      await page.locator('#q').fill(query);
      const hits = await page.locator('.res').evaluateAll(links => links.slice(0,2).map(a=>a.href));
      assert(hits.some(href=>href.includes(expected)), query+' '+hits);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,'four-language routes, CSV, quiz, live rate calculation and task search');
  } finally {
    await browser.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
