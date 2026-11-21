/* Non-invasive reading affordances; original pagination/navigation owns chapter state. */
(() => {
  const lang=document.documentElement.lang.split('-')[0];
  if(document.querySelector('.topbar .right')&&document.querySelector('.sidebar a[href^="#"]'))document.body.classList.add('reader-paginated');
  const copy={zh:['跳至正文','切换深色模式','横向滚动阅读表格','打开章节目录'],en:['Skip to content','Toggle dark mode','Scrollable table','Open chapter navigation'],ja:['本文へ移動','ダークモード切替','横スクロールの表','章の目次を開く'],ko:['본문으로 이동','다크 모드 전환','가로 스크롤 표','챕터 목록 열기']}[lang]||['Skip to content','Toggle dark mode','Scrollable table','Open chapter navigation'];
  const main=document.querySelector('main,.main,.main-wrap');
  if(main){if(!main.id)main.id='readerContent';main.tabIndex=-1;const skip=document.createElement('a');skip.className='reader-skip';skip.href='#'+main.id;skip.textContent=copy[0];skip.addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView({block:'start'});});document.body.prepend(skip);}
  const tools=document.querySelector('.topbar .right,.topbar-right');
  if(tools&&!document.getElementById('themeToggle')){const b=document.createElement('button');b.id='themeToggle';b.type='button';b.className='reader-theme';b.textContent='◐';b.setAttribute('aria-label',copy[1]);tools.append(b);}
  // Keep horizontal code scrolling reachable without triggering chapter shortcuts.
  document.querySelectorAll('pre:not([tabindex])').forEach(block => { block.tabIndex = 0; });
  document.querySelectorAll('table').forEach(table=>{if(table.parentElement.classList.contains('table-scroll'))return;const scroller=document.createElement('div');scroller.className='table-scroll';scroller.tabIndex=0;scroller.setAttribute('role','region');scroller.setAttribute('aria-label',copy[2]);table.before(scroller);scroller.append(table);});
  if(location.pathname.includes('/topics/docker/')){
    const title=document.querySelector('h1')?.textContent.trim();
    try{localStorage.setItem('pkb-last',JSON.stringify({page:location.pathname.split('/').pop(),anchor:'',label:title,doc:'Docker',ts:Date.now()}));}catch{}
  }
  const title=document.querySelector('h1')?.textContent.trim();
  const locationBar=document.createElement('nav');locationBar.className='reader-location';
  locationBar.setAttribute('aria-label',({zh:'阅读位置',en:'Reading location',ja:'現在の位置',ko:'읽기 위치'})[lang]);
  const home=document.createElement('a');home.href=(location.pathname.includes('/docker/')?'../../':'../')+'index'+(lang==='zh'?'':'.'+lang)+'.html';home.textContent=({zh:'知识库',en:'Library',ja:'ライブラリ',ko:'라이브러리'})[lang];
  const sep=document.createElement('span');sep.className='sep';sep.textContent='/';sep.setAttribute('aria-hidden','true');
  const current=document.createElement('strong');current.textContent=title||document.title.split('·')[0];
  locationBar.append(home,sep,current);
  if(main){const wrap=main.querySelector('.wrap');if(wrap){locationBar.classList.add('reader-location-outside');main.prepend(locationBar);}else main.prepend(locationBar);}
  const body=document.body;
  const sidebar=document.getElementById('sidebar')||document.querySelector('.sidebar');
  const menu=document.querySelector('#menuBtn,.menu-toggle');
  if(sidebar&&menu){if(!sidebar.id)sidebar.id='sidebar';menu.setAttribute('aria-controls',sidebar.id);menu.setAttribute('aria-label',copy[3]);const sync=()=>{const open=sidebar.classList.contains('open');menu.setAttribute('aria-expanded',String(open));const mobile=getComputedStyle(menu).display!=='none';sidebar.inert=mobile&&!open;body.classList.toggle('reader-menu-open',mobile&&open);};new MutationObserver(sync).observe(sidebar,{attributes:true,attributeFilter:['class']});window.addEventListener('resize',sync);document.addEventListener('keydown',e=>{if(e.key==='Tab'&&sidebar.classList.contains('open')&&getComputedStyle(menu).display!=='none'){const items=[...sidebar.querySelectorAll('a[href],input,button')].filter(el=>el.getClientRects().length);const first=items[0],last=items[items.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===menu)){e.preventDefault();last?.focus();}else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===menu)){e.preventDefault();first?.focus();}}if(e.key==='Escape'&&sidebar.classList.contains('open')){sidebar.classList.remove('open');document.querySelector('.sidebar-backdrop')?.classList.remove('active');document.querySelector('.sb-backdrop')?.classList.remove('on');menu.focus();sync();}});sync();}
})();
