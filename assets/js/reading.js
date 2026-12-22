/* Non-invasive reading affordances; original pagination/navigation owns chapter state. */
(() => {
  const lang=document.documentElement.lang.split('-')[0];
  if(document.querySelector('.topbar .right')&&document.querySelector('.sidebar a[href^="#"]'))document.body.classList.add('reader-paginated');
  const copy={zh:['跳至正文','切换深色模式','横向滚动阅读表格','打开章节目录'],en:['Skip to content','Toggle dark mode','Scrollable table','Open chapter navigation'],ja:['本文へ移動','ダークモード切替','横スクロールの表','章の目次を開く'],ko:['본문으로 이동','다크 모드 전환','가로 스크롤 표','챕터 목록 열기']}[lang]||['Skip to content','Toggle dark mode','Scrollable table','Open chapter navigation'];
  const main=document.querySelector('main,.main,.main-wrap');
  if(main){if(!main.id)main.id='readerContent';main.tabIndex=-1;const skip=document.createElement('a');skip.className='reader-skip';skip.href='#'+main.id;skip.textContent=copy[0];skip.addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView({block:'start'});});document.body.prepend(skip);}
  const tools=document.querySelector('.topbar .right,.topbar-right');
  if(tools&&!document.getElementById('themeToggle')){const b=document.createElement('button');b.id='themeToggle';b.type='button';b.className='reader-theme';b.textContent='◐';b.setAttribute('aria-label',copy[1]);tools.append(b);}
  const [copyLabel, copiedLabel, failedLabel] = ({
    zh: ['复制', '已复制 ✓', '复制失败，请手动选择'],
    en: ['Copy', 'Copied ✓', 'Copy failed. Select manually.'],
    ja: ['コピー', 'コピー完了 ✓', 'コピーできません。手動で選択してください'],
    ko: ['복사', '복사됨 ✓', '복사 실패. 직접 선택하세요']
  })[lang] || ['Copy', 'Copied ✓', 'Copy failed. Select manually.'];

  async function copyCode(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for local files, older browsers and restricted clipboard access.
      const focused = document.activeElement;
      const input = document.createElement('textarea');
      input.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
      input.readOnly = true;
      input.value = text;
      document.body.append(input);
      try {
        input.select();
        return document.execCommand('copy');
      } catch {
        return false;
      } finally {
        input.remove();
        focused?.focus({preventScroll: true});
      }
    }
  }

  document.querySelectorAll('pre,.prompt-box:has(> code)').forEach(block => {
    const promptBox=block.classList.contains('prompt-box');
    if (promptBox && (block.querySelectorAll(':scope > code').length!==1 || !block.querySelector(':scope > .pt'))) return;
    if (!promptBox && !block.hasAttribute('tabindex')) block.tabIndex = 0;
    // Docker lessons already inserted a per-page button before this script ran.
    block.querySelector(':scope > .copy-btn')?.remove();
    const code = block.querySelector(':scope > code:only-child') || (promptBox?block.querySelector(':scope > code'):null);
    const source = (code || block).textContent;
    if (!source.trim()) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-btn';
    button.textContent = copyLabel;
    button.setAttribute('aria-live', 'polite');
    let reset;
    button.addEventListener('click', async () => {
      const ok = await copyCode(code ? code.textContent : source);
      button.textContent = ok ? copiedLabel : failedLabel;
      button.classList.toggle('ok', !!ok);
      clearTimeout(reset);
      reset = setTimeout(() => {
        button.textContent = copyLabel;
        button.classList.remove('ok');
      }, ok ? 1600 : 4500);
    });
    if(promptBox)block.querySelector(':scope > .pt').append(button);
    else block.append(button);
  });
  document.querySelectorAll('table').forEach((table,tableIndex) => {
    let scroller = table.parentElement;
    if (!scroller.classList.contains('table-scroll')) {
      scroller = document.createElement('div');
      scroller.className = 'table-scroll';
      table.before(scroller);
      scroller.append(table);
    }
    scroller.tabIndex = 0;
    scroller.setAttribute('role', 'region');
    const columns=Array.from(table.querySelectorAll('tr:first-child th')).slice(0,3)
      .map(cell=>cell.textContent.trim()).filter(Boolean);
    const tableName=table.caption?.textContent.trim() || columns.join(' / ');
    scroller.setAttribute('aria-label', [copy[2],tableIndex+1,tableName].filter(Boolean).join(' · '));
    // Preserve true tables for matrices and multi-level headers. The older
    // localized guides have their own card layout and semantics.
    if (table.classList.contains('project-totals') || document.querySelector('link[href*="guide-reading.css"]') ||
        table.querySelector('table,[colspan],[rowspan],tfoot')) return;
    const [header, ...rows] = Array.from(table.rows);
    if (!header || !rows.length || header.cells.length < 2 || header.cells.length > 4) return;
    const headings = Array.from(header.cells);
    if (!headings.every(cell => cell.tagName === 'TH' && cell.textContent.trim()) ||
        !rows.every(row => row.cells.length === headings.length && !row.querySelector('th'))) return;
    table.classList.add('reader-list-table');
    header.classList.add('reader-table-head');
    table.setAttribute('role', 'table');
    header.setAttribute('role', 'row');
    headings.forEach(cell => {
      cell.scope = 'col';
      cell.setAttribute('role', 'columnheader');
    });
    for (const row of rows) {
      row.setAttribute('role', 'row');
      Array.from(row.cells).forEach((cell, index) => {
        cell.setAttribute('role', 'cell');
        cell.dataset.readerLabel = headings[index].textContent.trim();
      });
    }
  });
  if(location.pathname.includes('/topics/docker/')){
    const title=document.querySelector('h1')?.textContent.trim();
    try{localStorage.setItem('pkb-last',JSON.stringify({page:location.pathname.split('/').pop(),anchor:'',label:title,doc:'Docker',ts:Date.now()}));}catch{}
  }
  const title=document.querySelector('h1')?.textContent.trim();
  const locationBar=document.createElement('nav');locationBar.className='reader-location';
  locationBar.setAttribute('aria-label',({zh:'阅读位置',en:'Reading location',ja:'現在の位置',ko:'읽기 위치'})[lang]);
  const home=document.createElement('a');home.href=(location.pathname.includes('/docker/')?'../../':'../')+'index'+(lang==='zh'?'':'.'+lang)+'.html';home.textContent=({zh:'知识库',en:'Library',ja:'ライブラリ',ko:'라이브러리'})[lang];
  const sep=document.createElement('span');sep.className='sep';sep.textContent='/';sep.setAttribute('aria-hidden','true');
  const current=document.createElement('strong');
  const topicTitle = document.title.split('·')[0].trim();
  current.textContent = location.pathname.includes('/docker/') ? title || topicTitle : topicTitle;
  locationBar.append(home,sep,current);
  // When the first page and its h1 are hidden, keep a document title for
  // screen readers even on phones where the visual breadcrumb is shortened.
  const docHeading=main?.querySelector('.hero h1');
  if(docHeading){
    const readerTitle=document.createElement('span');
    readerTitle.className='reader-context-title';
    readerTitle.textContent=docHeading.textContent.trim();
    readerTitle.setAttribute('role','heading');
    readerTitle.setAttribute('aria-level','1');
    readerTitle.hidden=true;
    main.prepend(readerTitle);
    document.addEventListener('chapterchange',()=>{
      readerTitle.hidden=!docHeading.closest('.page-hidden');
    });
  }
  if(main&&!document.body.classList.contains('standalone')){const wrap=main.querySelector('.wrap');if(wrap){locationBar.classList.add('reader-location-outside');main.prepend(locationBar);}else main.prepend(locationBar);}
  const body=document.body;
  const sidebar=document.getElementById('sidebar')||document.querySelector('.sidebar');
  const menu=document.querySelector('#menuBtn,.menu-toggle');
  if (!sidebar || !menu) return;
  if (!sidebar.id) sidebar.id = 'sidebar';
  menu.setAttribute('aria-controls', sidebar.id);
  menu.setAttribute('aria-label', copy[3]);

  const mobileMenu = () => getComputedStyle(menu).display !== 'none';
  function closeMenu() {
    sidebar.classList.remove('open');
    document.querySelector('.sidebar-backdrop')?.classList.remove('active');
    document.querySelector('.sb-backdrop')?.classList.remove('on');
  }

  function syncMenu() {
    const mobile = mobileMenu();
    if (!mobile && sidebar.classList.contains('open')) closeMenu();
    const open = mobile && sidebar.classList.contains('open');
    menu.setAttribute('aria-expanded', String(open));
    if (mobile && !open && sidebar.contains(document.activeElement)) {
      menu.focus({preventScroll: true});
    }
    sidebar.inert = mobile && !open;
    body.classList.toggle('reader-menu-open', open);
  }
  new MutationObserver(syncMenu).observe(sidebar, {attributes: true, attributeFilter: ['class']});
  window.addEventListener('resize', syncMenu);
  syncMenu();

  const dockerSearch = document.getElementById('sideSearch');
  if (dockerSearch) {
    const active = sidebar.querySelector('.nav-item.on');
    if (active) {
      active.setAttribute('aria-current', 'page');
      sidebar.scrollTop = Math.max(0, active.offsetTop - sidebar.clientHeight / 2);
    }
    // Legacy chapter shortcuts are attached to document. Keep arrows available
    // to native scrollers, controls and browser history on all Docker lessons.
    document.addEventListener('keydown', event => {
      const editing = event.target.closest('input,textarea,select,[contenteditable="true"]');
      const arrows = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
      if (editing || event.isComposing || event.defaultPrevented ||
          (arrows && (event.altKey || event.ctrlKey || event.metaKey ||
           event.target.closest('pre,.table-scroll,a,button,summary')))) {
        if (arrows) event.stopPropagation();
        return;
      }
      const jump = (event.key === '/' && !event.altKey && !event.ctrlKey && !event.metaKey) ||
                   ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k');
      if (jump && mobileMenu() && !sidebar.classList.contains('open')) {
        menu.click();
        syncMenu();
      }
    }, true);
  }

  document.addEventListener('keydown', event => {
    if (!sidebar.classList.contains('open') || !mobileMenu() || event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      menu.focus();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [...sidebar.querySelectorAll('a[href],input,button')].filter(el => el.getClientRects().length);
    const first = items[0];
    const last = items[items.length - 1];
    if (document.activeElement === menu || !sidebar.contains(document.activeElement) ||
        (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  });
})();
