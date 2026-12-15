/* Run against the preview server. Tests use the same links and inputs readers use. */
const assert = require('node:assert/strict');
const { chromium, firefox, webkit } = require('playwright');
const base = process.env.SITE_BASE_URL || 'http://127.0.0.1:4173';
const engine = process.env.LAYOUT_BROWSER || 'chromium';

async function main() {
  const browserType = {chromium, firefox, webkit}[engine];
  const executablePath = engine === 'chromium' ? process.env.CHROME_EXECUTABLE : undefined;
  const browser = await browserType.launch({executablePath});
  try {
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
