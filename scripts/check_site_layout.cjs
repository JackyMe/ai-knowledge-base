/* Check all public pages, including legacy redirects, with a selectable Playwright engine. */
const fs = require('node:fs');
const path = require('node:path');
const { chromium, firefox, webkit } = require('playwright');
const engine = process.env.LAYOUT_BROWSER || 'chromium';
const browserType = { chromium, firefox, webkit }[engine];
const base = process.env.SITE_BASE_URL || 'http://127.0.0.1:4173';
const widths = [320, 390, 768, 1440];

function checkViewport() {
  const overflow = document.documentElement.scrollWidth > innerWidth + 2;
  const controls = document.querySelectorAll('.topbar a,.topbar button');
  const topOverflow = [...controls].some(element => {
    if (!element.getClientRects().length) return false;
    const rect = element.getBoundingClientRect();
    return rect.right > innerWidth + 2 || rect.left < -2;
  });
  const visible = typeof order !== 'undefined' && order.length ?
    order.filter(id=>document.getElementById(id)?.getClientRects().length) : [];
  const wrongChapter = typeof order !== 'undefined' && order.length > 0 &&
    (visible.length !== 1 || visible[0] !== curPage);
  return { overflow, topOverflow, wrongChapter, visible:wrongChapter ? visible : undefined };
}

async function main() {
  process.chdir(path.join(__dirname, '..'));
  if (!browserType) throw new Error('Unknown LAYOUT_BROWSER: ' + engine);
  const executablePath = engine === 'chromium' ? process.env.CHROME_EXECUTABLE : undefined;
  const browser = await browserType.launch({headless:true, executablePath});
  try {
    const page = await browser.newPage({reducedMotion:'reduce'});
    const failures = [], errors = [];
    let layouts = 0, chapters = 0;
    page.on('pageerror', error => errors.push({url:page.url(), error:String(error)}));
    const files = [
      ...fs.readdirSync('.').filter(file => /^(index|404)(\.(en|ja|ko))?\.html$/.test(file)),
      ...fs.readdirSync('read').filter(file=>file.endsWith('.html')).map(file=>'read/'+file),
      ...fs.readdirSync('topics', {recursive:true})
        .filter(file => file.endsWith('.html') && !file.includes('_backup'))
        .map(file => 'topics/' + file)
    ];
    for (const file of files) {
      const url = base + '/' + file;
      const redirect = file.startsWith('topics/codex-config.');
      if (redirect) {
        const destination = url.replace('codex-config.', 'codex-guide.') + '#config-auth';
        await Promise.all([
          page.waitForURL(destination, {waitUntil:'domcontentloaded'}),
          page.goto(url, {waitUntil:'commit'})
        ]);
        await page.locator('#config-auth').waitFor({state:'visible'});
      } else {
        await page.goto(url, {waitUntil:'domcontentloaded'});
      }
      const ids = await page.evaluate(() => typeof order === 'undefined' ? [] : order);
      for (const width of widths) {
        await page.setViewportSize({width, height:940});
        for (const id of ids.length ? ids : [null]) {
          if (id) await page.evaluate(id => showPage(id, null, 'none'), id);
          const state = await page.evaluate(checkViewport);
          if (state.overflow || state.topOverflow || state.wrongChapter) failures.push({file,width,id,...state});
          if (id) chapters++;
        }
        layouts++;
      }
    }
    // A local script may be unavailable. Check the native layout before and
    // after opening every disclosure, including the longest tables and commands.
    const plain=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:844}});
    let staticLayouts=0;
    for (const file of files.filter(name=>!name.startsWith('topics/codex-config.'))) {
      await plain.goto(base+'/'+file,{waitUntil:'load'});
      const [initial,expanded]=await plain.evaluate(()=>{
        const width=()=>document.documentElement.scrollWidth-innerWidth;
        const before=width();
        for (const item of document.querySelectorAll('details')) item.open=true;
        return [before,width()];
      });
      if(initial>2 || expanded>2)failures.push({file,width:320,noScripts:true,initial,expanded});
      staticLayouts+=2;
    }
    const report = {engine, files:files.length, layouts, chapters, staticLayouts, failures, errors};
    if (process.env.LAYOUT_REPORT) fs.writeFileSync(process.env.LAYOUT_REPORT, JSON.stringify(report,null,2));
    console.log(JSON.stringify({...report, failures:failures.slice(0,10), failureCount:failures.length},null,2));
    if (failures.length || errors.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
main().catch(error => {console.error(error);process.exitCode=1;});
