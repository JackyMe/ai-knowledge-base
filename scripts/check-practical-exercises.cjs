/* Exercise the Chinese starter lessons from their public links and supplied inputs. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, firefox, webkit } = require('playwright');
const engine = process.env.LAYOUT_BROWSER || 'chromium';
const base = (process.env.SITE_BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const topics = ['ai-leverage-guide', 'prompt-context-engineering', 'ai-capability-expansion'];
const url = (topic, anchor) => base + '/topics/' + topics[topic] + '.html#' + anchor;

async function starter(page) {
  await page.goto(url(0, 'map'));
  const original = await page.locator('#map pre code').first().textContent();
  assert(original.includes('[5]') && !original.includes('[6]'));
  const notes = original.slice(original.indexOf('[1]'));
  assert(!notes.includes('305'));
  const next = async (id, topic, destination) => {
    await page.locator('#' + id + ' .lesson-next a').click();
    await page.waitForURL(url(topic, destination));
    await page.locator('#' + destination).waitFor();
  };
  await next('map', 1, 'overview');
  assert.equal(await page.locator('#overview--version-b + pre code').textContent(), original);
  const short = await page.locator('#overview pre code').first().textContent();
  assert.equal(short.slice(short.indexOf('[1]')), notes);
  await next('overview', 0, 'writing');
  assert((await page.locator('#writing--standalone + pre code').textContent()).includes(notes));
  await next('writing', 0, 'principles');
  assert((await page.locator('#principles table tr').count()) > 1);
  await next('principles', 0, 'cases');
  const newFacts = await page.locator('#cases pre code').first().textContent();
  assert.match(newFacts, /\[6\].*305/);
  assert.match(newFacts, /\[7\].*15.*空白/);

  // A missing group size cannot be silently counted as zero.
  const seat = page.locator('#seat-check');
  for (const staff of ['3', '5']) {
    for (const party of ['', '1', '2', '3']) {
      await seat.locator('[name=staff]').selectOption(staff);
      await seat.locator('[name=party]').selectOption(party);
      const seats = 20 - 15 - Number(staff) - Number(party);
      const result = await seat.locator('output').innerText();
      const expected = !party ? '未知' : seats < 0 ? '超出 ' + -seats :
        seats === 0 ? '正好满员' : '还剩 ' + seats;
      assert(result.includes(expected), result);
    }
  }
  await page.goto(url(0, 'tools--skydive'));
  await page.locator('#tools [href="#seat-check"]').click();
  await seat.waitFor();
  assert.equal(new URL(page.url()).hash, '#seat-check');
}

async function fileBoundaries(page) {
  await page.goto(url(1, 'multimodal--last-record'));
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#multimodal [download]').click()
  ]);
  // This exercise has two unquoted CSV columns. The last event changes the total.
  const csv = fs.readFileSync(await download.path(), 'utf8').trim().split(/\r?\n/);
  assert.equal(csv.shift(), 'id,status');
  assert.equal(csv.length, 1001);
  const active = new Set();
  for (const row of csv.slice(0, -1)) {
    assert.match(row, /^R\d{4},active$/);
    active.add(row.split(',')[0]);
  }
  assert.equal(active.size, 1000);
  assert.equal(csv.at(-1), 'R0427,cancelled');
  active.delete(csv.at(-1).split(',')[0]);
  assert.equal(active.size, 999);
}

async function comparison(page) {
  await page.goto(url(1, 'eval--compare'));
  const report = page.locator('#eval--compare [role=status]');
  assert.match(await report.innerText(), /第 3 题会给出错误地点/);
  await page.locator('[data-preset=both]').click();
  assert.match(await report.innerText(), /全部通过/);
  await page.fill('#eval-candidate', '305 待定 203 待定 待定');
  assert.match(await report.innerText(), /第 3 题会给出错误地点.*第 5 题漏掉/);
  await page.fill('#eval-candidate', '305 待定 305 待定');
  assert.match(await report.innerText(), /等待补齐/);
  await page.fill('#eval-candidate', '３０５，待定、305/待定 203');
  assert.match(await report.innerText(), /全部通过/);
  await page.fill('#eval-candidate', '305 待定 305 待定 未提及');
  assert.match(await report.innerText(), /等待补齐/);
  await page.locator('[data-preset=worse]').click();
  assert.match(await report.innerText(), /第 3 题会给出错误地点/);
}

async function attendance(page) {
  await page.goto(url(2, 'case-a'));
  const form = page.locator('#attendance-demo');
  const input = form.locator('input');
  const save = async value => {
    await input.fill(value);
    await form.locator('[type=submit]').click();
  };
  await page.evaluate(() => localStorage.setItem('other-lesson', 'keep'));
  await save('3');
  await input.fill('5');
  await page.reload();
  assert.equal(await input.inputValue(), '3');
  await save('0');
  await page.reload();
  assert.equal(await input.inputValue(), '0');
  for (const value of ['21', '-1', '2.5', '']) {
    await save(value);
    assert.match(await form.locator('output').innerText(), /保存未执行/);
    await page.reload();
    assert.equal(await input.inputValue(), '0');
  }
  await page.locator('#attendance-clear').click();
  await page.reload();
  assert.equal(await input.inputValue(), '');
  assert.equal(await page.evaluate(() => localStorage.getItem('other-lesson')), 'keep');
  await page.goto(url(2, 'case-studies--extra-1'));
  assert((await page.locator('#case-studies details[open] pre code').count()) >= 3);
}

async function deniedStorage(page) {
  await page.addInitScript(() => {
    for (const key of ['getItem', 'setItem', 'removeItem']) {
      Storage.prototype[key] = () => { throw new DOMException('Denied', 'SecurityError'); };
    }
  });
  await page.goto(url(2, 'case-a'));
  const report = page.locator('#attendance-demo output');
  assert.match(await report.innerText(), /无法读取/);
  await page.fill('#attendance-number', '5');
  await page.click('#attendance-demo [type=submit]');
  assert.match(await report.innerText(), /无法保存/);
  await page.click('#attendance-clear');
  assert.match(await report.innerText(), /无法清除/);
}

async function expandedLayouts(page) {
  let layouts = 0;
  for (const topic of topics) {
    await page.goto(base + '/topics/' + topic + '.html');
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({width, height:844});
      const count = await page.evaluate(() => {
        const sections = document.querySelectorAll('main section[id]');
        for (const section of sections) {
          showPage(section.id, null, 'none');
          for (const fold of section.querySelectorAll('details')) fold.open = true;
          if (document.documentElement.scrollWidth > innerWidth + 2) throw Error(section.id + ' page overflow');
          for (const form of section.querySelectorAll('form')) {
            if (form.scrollWidth > form.clientWidth + 2) throw Error(form.id + ' form overflow');
          }
          for (const table of section.querySelectorAll('table')) {
            if (!table.classList.contains('reader-list-table') ||
                [...table.rows].some(row => row.cells.length !== table.rows[0].cells.length)) {
              throw Error(section.id + ' invalid mobile table');
            }
          }
        }
        return sections.length;
      });
      assert(count > 0);
      layouts += count;
    }
  }
  return layouts;
}

async function main() {
  const browser = await {chromium, firefox, webkit}[engine].launch({
    executablePath:engine === 'chromium' ? process.env.CHROME_EXECUTABLE : undefined
  });
  try {
    const errors = [];
    const open = async () => {
      const page = await browser.newPage({
        viewport:{width:390, height:844}, reducedMotion:'reduce',
        colorScheme:engine === 'firefox' ? 'dark' : 'light'
      });
      page.setDefaultTimeout(10000);
      page.on('pageerror', error => errors.push(String(error)));
      return page;
    };
    const page = await open();
    await starter(page);
    await fileBoundaries(page);
    await comparison(page);
    await attendance(page);
    await deniedStorage(await open());
    const layouts = await expandedLayouts(page);
    assert.deepEqual(errors, []);
    console.log('PASS', engine, layouts, 'expanded layouts, linked starter lessons, seat totals, CSV boundary, scoring and storage');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
