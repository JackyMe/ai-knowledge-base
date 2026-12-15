/* Exercise the published workbook against its downloadable source files. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, firefox, webkit } = require('playwright');
const base = process.env.SITE_BASE_URL || 'http://127.0.0.1:4173';
const engine = process.env.LAYOUT_BROWSER || 'chromium';

async function downloadText(page, selector) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.locator(selector).click()
  ]);
  return fs.readFileSync(await file.path(), 'utf8').trim();
}

// The training CSV has five simple, unquoted fields with no embedded separators.
function parseRows(text) {
  const [header, ...records] = text.split(/\r?\n/);
  assert.equal(header, 'slot,id,updated,status,attended');
  return records.map(line => {
    const [slot, id, time, status, attended] = line.split(',');
    assert.match(slot, /^(AM|PM)$/);
    assert.match(attended, /^(yes|no)$/);
    return {line, slot, id, time, status, attended};
  });
}

function cleanRows(rows) {
  const seen = new Set();
  const unique = rows.filter(row => {
    if (seen.has(row.line)) return false;
    seen.add(row.line);
    return true;
  });
  const latest = unique.filter(row => !unique.some(other =>
    row.slot === other.slot && row.id === other.id && row.time < other.time
  ));
  const valid = latest.filter(row => row.status === 'active');
  return [rows, unique, latest, valid];
}

async function main() {
  const type = {chromium, firefox, webkit}[engine];
  const executablePath = engine === 'chromium' ? process.env.CHROME_EXECUTABLE : undefined;
  const browser = await type.launch({executablePath});
  try {
    const page = await browser.newPage({viewport: {width: 390, height: 844}, reducedMotion: 'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.setDefaultTimeout(8000);
    for (const suffix of ['', '.en', '.ja', '.ko']) {
      const lang = suffix.slice(1) || 'zh';
      const url = base + '/topics/workshop' + suffix + '.html';
      await page.goto(url + '#clean');
      const original = await downloadText(page, '#clean a[href$="workshop-raw.csv"]');
      const final = await downloadText(page, '#clean a[href$="workshop-clean.csv"]');
      const drill = await downloadText(page, '#clean .download-data');
      assert.equal(drill.split('\n').length, 8);
      assert((await page.locator('#clean pre code').first().textContent()).includes(drill));
      const steps = cleanRows(parseRows(original));
      assert.deepEqual(steps.map(records => records.length), [54, 53, 51, 50]);
      assert.deepEqual(parseRows(final).map(row => row.line).sort(), steps[3].map(row => row.line).sort());
      const expected = ['AM','PM'].map(slot => {
        const records = steps[3].filter(row => row.slot === slot);
        return [records.length,records.filter(row => row.attended === 'yes').length];
      });
      assert.deepEqual(expected, [[10,8],[40,20]]);
      await page.locator('.all-records summary').click();
      for (const number of [0,1,2,3,1,3]) {
        await page.locator('.project-steps label').nth(number).click();
        const actual = await page.locator('.all-records tbody tr:visible').evaluateAll(rows =>
          rows.map(row => Array.from(row.cells).slice(1).map(cell => cell.textContent).join(','))
        );
        assert.deepEqual(actual,steps[number].map(row => row.line));
      }
      await page.goto(url + '#metrics');
      assert.deepEqual(await page.locator('.comparison strong').allTextContents(),['56%','65%']);
      await page.locator('.metric-row input').first().fill('0');
      assert.deepEqual(await page.locator('.comparison strong').allTextContents(),['—','—']);
      await page.goto(url + '#charts');
      for (const [mode, values] of [['counts',['8','20']],['rates',['80%','50%']]]) {
        await page.locator('.chart-switch input[value="'+mode+'"]+span').click();
        assert.deepEqual(await page.locator('.attendance-bar:visible strong').allTextContents(), values);
      }
      for (const width of [320, 768, 1440]) {
        await page.setViewportSize({width,height:844});
        for (const key of ['clean','charts','slides','review']) {
          await page.goto(url+'#'+key);
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+2),
            lang+' '+key+' '+width+'px');
        }
      }
      await page.goto(url + '#slides');
      assert.equal(await page.locator('.report-sheets li').count(),3);
      const report = await downloadText(page, '#slides a[href$="workshop-report-'+lang+'.md"]');
      assert.equal(report.split('\n---\n').length,3);
      assert(report.includes('50 | 28 | 56%'));
      assert(report.includes('R4'));
      await page.goto(url+'#review');
      assert.equal(await downloadText(page, '#review a[href$=".md"]'), report);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',engine,'four locales, published source and clean CSV, all cleanup steps, metric boundaries, chart modes, report and widths');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode=1; });
