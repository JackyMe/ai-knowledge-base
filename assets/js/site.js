/* ============================================
   AI 知识库 · 全站共享交互脚本 v2(分页模式)
   左侧目录 = Tab:点击切换章节页,不再整页长滚动
   其余:进度条 / 筛选 / 复制 / 灯箱 / ⌘K 跳转 / 阅读记忆
   ============================================ */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const menuBtn=$('#menuBtn'),sidebar=$('#sidebar'),topBtn=$('#topBtn'),prog=$('#prog'),sf=$('#sideFilter');
/* 移动端侧栏遮罩:打开时点正文/遮罩或按 Esc 关闭 */
let sbBackdrop=null;
if(sidebar){
  sbBackdrop=document.createElement('div');sbBackdrop.className='sb-backdrop';
  document.body.appendChild(sbBackdrop);
  const syncSb=()=>sbBackdrop.classList.toggle('on',sidebar.classList.contains('open'));
  sbBackdrop.addEventListener('click',()=>{sidebar.classList.remove('open');syncSb()});
  menuBtn&&menuBtn.addEventListener('click',()=>{sidebar.classList.toggle('open');syncSb()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&sidebar.classList.contains('open')){sidebar.classList.remove('open');syncSb()}});
  window.__syncSb=syncSb;   /* 供下方链接点击关闭时同步遮罩 */
}
const scrollBehavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
topBtn?.addEventListener('click',()=>scrollTo({top:0,behavior:scrollBehavior()}));

function onScroll(){topBtn&&topBtn.classList.toggle('show',scrollY>600);
  if(prog){const h=document.documentElement;
    const total=h.scrollHeight-innerHeight;
    prog.style.width=(total>0?Math.min(100,scrollY/total*100):0)+'%'}}
addEventListener('scroll',onScroll,{passive:true});

/* ---------- 分页模式:把每个侧栏条目变成一页 ---------- */
const wrap=$('.wrap');
const links=$$('.sidebar a[href^="#"]');
const pageIds=links.map(a=>a.getAttribute('href').slice(1));
const firstId=pageIds[0];
const pages=Object.create(null);                 // pageId -> 顶层元素数组
const elPage=new Map();         // 顶层元素 -> pageId
let curPage=null;

function chapterLabel(link) {
  const number = link.querySelector('.no');
  if (!number) return link.textContent.replace(/^\d+\s+/, '').trim();
  return link.textContent.slice(link.textContent.indexOf(number.textContent) + number.textContent.length).trim();
}
function labelOf(id) {
  const link = links.find(item => item.hash === '#' + id);
  return link ? chapterLabel(link) : id;
}

(function buildPages(){
  if(!wrap||!pageIds.length)return;
  let cur=null;const pre=[];
  [...wrap.children].forEach(ch=>{
    if(ch.classList&&ch.classList.contains('footer'))return;   // 页脚常驻
    if(ch.id&&pageIds.includes(ch.id))cur=ch.id;
    if(cur===null){pre.push(ch);return}
    (pages[cur]=pages[cur]||[]).push(ch);elPage.set(ch,cur);
  });
  if(pre.length&&pages[firstId]){                               // hero 等归入第一页
    pages[firstId]=[...pre,...pages[firstId]];
    pre.forEach(ch=>elPage.set(ch,firstId));
  }
})();
const order=pageIds.filter(id=>pages[id]);

/* 底部 上一章/下一章 */
let pv=null,nx=null;
if(order.length){
  const pager=document.createElement('div');pager.className='pager';
  pager.innerHTML='<a class="pv"></a><a class="nx"></a>';
  const foot=$('.wrap .footer');
  foot?wrap.insertBefore(pager,foot):wrap.appendChild(pager);
  pv=pager.querySelector('.pv');nx=pager.querySelector('.nx');
}
const docLang = document.documentElement.lang || (location.pathname.endsWith('.ko.html') ? 'ko' : (location.pathname.endsWith('.ja.html') ? 'ja' : (location.pathname.endsWith('.en.html') ? 'en' : 'zh')));
const isKo = docLang === 'ko' || location.pathname.endsWith('.ko.html');
const isJa = !isKo && (docLang === 'ja' || location.pathname.endsWith('.ja.html'));
const isEn = !isKo && !isJa && (docLang === 'en' || location.pathname.endsWith('.en.html'));

/* Route navigation is active only for known chapters. Missing registries and
   stale bookmarks always fall back to normal chapter navigation. */
const activeRouteId = new URL(location.href).searchParams.get('route');
let activeRoute = null;
let routeIndex = -1;
let returnStep = -1;
const routeNav = document.createElement('nav');
const routeBar = document.createElement('div');
const courseHome = document.querySelector('.reader-location a')?.href;
routeNav.className = 'learning-path-nav';
routeBar.className = 'path-context';
routeNav.hidden = routeBar.hidden = true;
if (activeRouteId && order.length && courseHome && window.study) {
  const locale = document.documentElement.lang.split('-')[0];
  const script = document.createElement('script');
  script.src = '../assets/js/topics' + (locale==='zh' ? '' : '.'+locale) + '.js';
  script.onload = () => {
    activeRoute = PATHS.find(route => route.id === activeRouteId);
    if (!activeRoute) return;
    wrap.querySelector('.pager').before(routeNav);
    chapterNav.after(routeBar);
    updateRoute();
    for (const name of ['storage','pageshow','studychange']) addEventListener(name, refreshStep);
  };
  document.head.append(script);
}
function makeLink(href, label) {
  const link = document.createElement('a');
  link.href=href;
  link.textContent=label;
  return link;
}
function refreshStep() {
  if (!activeRoute || routeIndex < 0) return;
  const progress = study.done(activeRoute);
  const yes = progress.has(study.stepKey(activeRoute.steps[routeIndex]));
  const button = routeNav.querySelector('button');
  button.setAttribute('aria-pressed',String(yes));
  button.textContent=(yes?'✓ ':'')+(yes?study.copy.unmark:study.copy.mark);
  routeNav.querySelector('small').textContent = study.available ?
      study.copy.doneLabel+' '+progress.size+' / '+activeRoute.steps.length+' · '+study.copy.local : study.copy.unavailable;
  routeBar.querySelector('progress').value = progress.size;
}
function updateRoute() {
  if (!activeRoute) return;
  const {title, steps} = activeRoute;
  routeIndex=steps.findIndex(step=>{
    const url=new URL(step.href,courseHome);
    return url.pathname.replace(/\.html$/,'')===location.pathname.replace(/\.html$/,'') && url.hash==='#'+curPage;
  });
  document.body.classList.toggle('route-reading',routeIndex>=0);
  routeNav.hidden = routeIndex<0;
  routeBar.hidden = false;
  const overview=new URL(courseHome);
  overview.searchParams.set('route',activeRoute.id);
  overview.hash='learning';
  if (routeIndex<0) {
    routeBar.replaceChildren(makeLink(overview.href,'← '+title));
    if (returnStep>=0) routeBar.append(makeLink(study.routeHref(activeRoute,steps[returnStep],courseHome),
        study.copy.back+' · '+steps[returnStep].label));
    return;
  }
  returnStep=routeIndex;
  const step=steps[routeIndex];
  const destination=steps[routeIndex+1];
  const progress=document.createElement('progress');
  progress.setAttribute('aria-label',title+' · '+study.copy.doneLabel);
  progress.max = steps.length;
  const instruction=document.createElement('span');
  instruction.textContent=step.note;
  routeBar.replaceChildren(makeLink(overview.href,'← '+title+' · '+(routeIndex+1)+' / '+steps.length),instruction,progress);
  const toggle=document.createElement('button');
  toggle.type='button';
  toggle.onclick=()=>{
    const completed=toggle.getAttribute('aria-pressed')!=='true';
    study.setDone(activeRoute,step,completed);
  };
  const status = document.createElement('small');
  status.setAttribute('role','status');
  const next = destination
    ? makeLink(study.routeHref(activeRoute,destination,courseHome),study.copy.next+' · '+destination.label+' →')
    : makeLink(overview.href,study.copy.review+' →');
  routeNav.setAttribute('aria-label',title);
  const left=document.createElement('div');
  left.append(makeLink(overview.href,title+' · '+(routeIndex+1)+' / '+steps.length),status);
  routeNav.replaceChildren(left,toggle,next);
  refreshStep();
}
function turnPage(by) {
  if (activeRoute && routeIndex>=0) {
    const step=activeRoute.steps[routeIndex+by];
    if(step) location.assign(study.routeHref(activeRoute,step,courseHome));
    return;
  }
  const id=order[order.indexOf(curPage)+by];
  if(id)showPage(id);
}

function updatePager(){
  if(!pv)return;
  const i=order.indexOf(curPage);
  const p=order[i-1],n=order[i+1];
  pv.style.visibility=p?'visible':'hidden';
  nx.style.visibility=n?'visible':'hidden';
  const pvLabel = isKo ? '← 이전 장' : (isJa ? '← 前の章' : (isEn ? '← Previous' : '← 上一章'));
  const nxLabel = isKo ? '다음 장 →' : (isJa ? '次の章 →' : (isEn ? 'Next →' : '下一章 →'));
  if(p){pv.innerHTML='<span>'+pvLabel+'</span><b>'+labelOf(p)+'</b>';pv.href='#'+p;}
  if(n){nx.innerHTML='<span>'+nxLabel+'</span><b>'+labelOf(n)+'</b>';nx.href='#'+n;}
}

function showPage(id,anchor,historyMode='push'){
  if(!order.length)return;
  if(!pages[id])id=firstId;
  if(curPage!==id){
    Object.entries(pages).forEach(([pid,els])=>
      els.forEach(el=>el.classList.toggle('page-hidden',pid!==id)));
    curPage=id;
    // Keep the reader still during navigation, including large tables.
    links.forEach(a=>{const active=a.getAttribute('href')==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    updatePager();
    updateRoute();
  }
  const target=anchor && document.getElementById(anchor);
  const subheading=target?.matches('h3,h4,summary') ? target.textContent.trim() : '';
  try {
    localStorage.setItem('pkb-last',JSON.stringify({
      page:location.pathname.split('/').pop(),route:activeRouteId,
      anchor:target && target.closest('section')?.id===id ? anchor : id,
      label:[labelOf(id),subheading].filter(Boolean).join(' › '),
      doc:document.title.split('·')[0].trim(),ts:Date.now()
    }));
  } catch {}
  const hash='#'+encodeURIComponent(anchor||id);
  if(historyMode==='replace')history.replaceState(null,'',hash);
  else if(historyMode==='push'&&location.hash!==hash)history.pushState(null,'',hash);
  updateChapterNav();
  if (historyMode==='push') {
    chapterDetails.open=false;
    const old=$('.lesson-toc[data-open="true"]');
    if(old) {
      delete old.dataset.open;
      old.querySelector('button')?.setAttribute('aria-expanded','false');
    }
  }
  document.dispatchEvent(new CustomEvent('chapterchange',{detail:{id,anchor}}));
  if(target && anchor!==id) {
    target.scrollIntoView({behavior:historyMode==='push'?scrollBehavior():'instant',block:'start'});
    if (historyMode==='push' && target.matches('h3,h4,summary')) {
      if (!target.hasAttribute('tabindex')) target.tabIndex=-1;
      target.focus({preventScroll:true});
    }
  } else scrollTo({top:0,behavior:'instant'});
  onScroll();

}
/* 任意锚点(含章节内 h3)→ 先切页再定位 */
function revealAnchor(id,historyMode='push'){
  if(pages[id]){showPage(id,null,historyMode);return}
  const el=document.getElementById(id);
  if(!el){showPage(firstId,null,historyMode);return}
  for(let node=el;node;node=node.parentElement){if(node.tagName==='DETAILS')node.open=true;}
  let p=el;while(p&&p.parentElement&&p.parentElement!==wrap)p=p.parentElement;
  showPage(elPage.get(p)||firstId,id,historyMode);
}
/* 侧栏点击 = 切页 */
links.forEach(a=>a.addEventListener('click',e=>{
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  showPage(a.getAttribute('href').slice(1));
  sidebar&&sidebar.classList.remove('open');
  window.__syncSb&&window.__syncSb();
}));
/* 正文内部锚点链接(速查卡片、交叉引用)同样切页 */
wrap&&wrap.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||!wrap.contains(a)||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();revealAnchor(a.getAttribute('href').slice(1));
});

/* ---------- 图片:失败兜底 + 灯箱 ---------- */
const lb=document.createElement('div');lb.className='lightbox';
const lbImg=document.createElement('img');lb.appendChild(lbImg);document.body.appendChild(lb);
lb.addEventListener('click',()=>lb.classList.remove('on'));
$$('figure img').forEach(im=>{
  im.addEventListener('error',()=>{const fb=im.getAttribute('data-fallback');
    if(fb){im.removeAttribute('data-fallback');im.src=fb;return}
    const f=im.closest('figure');if(f)f.style.display='none'});
  im.addEventListener('click',()=>{lbImg.src=im.src;lb.classList.add('on')})});

/* ---------- 侧栏章节筛选 ---------- */
const filterStatus=document.createElement('p');filterStatus.className='chapter-filter-status';filterStatus.setAttribute('role','status');
if(sf)sf.parentElement.after(filterStatus);
sf&&sf.addEventListener('input',()=>{const q=sf.value.trim().toLowerCase().replace(/skydrive/g,'skydive');let count=0;
  $$('.nav-group').forEach(g=>{let vis=0;
    g.querySelectorAll('a').forEach(a=>{const hit=!q||a.textContent.toLowerCase().includes(q);
      a.style.display=hit?'':'none';if(hit){vis++;count++;}});
    g.style.display=vis?'':'none'});
  filterStatus.textContent=q?(count?`${count} / ${order.length}`:emptyText):'';});

/* ---------- ⌘K 快速跳转(自动切页) ---------- */
function escq(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
const items=[];let lastH2='';
$$('h2, h3').forEach((h,i)=>{
  let anchor=h.id;
  if(!anchor){const sec=h.closest('section[id]');
    if(h.tagName==='H2'&&sec)anchor=sec.id;else{h.id=h.tagName.toLowerCase()+'-'+i;anchor=h.id}}
  if(h.tagName==='H2'){lastH2=h.textContent.trim();items.push({id:anchor,label:lastH2,group:''})}
  else items.push({id:anchor,label:h.textContent.trim(),group:lastH2})});
/* Longer reference articles can be skimmed without opening the global picker. */
if (!document.body.classList.contains('learning-guide') && !document.querySelector('script[src*="guide-reading.js"]')) {
  const jumpLabel = isEn ? 'In this chapter' : isJa ? 'この章の内容' : isKo ? '이 장의 내용' : '本章速查';
  for (const section of $$('.wrap > section[id]')) {
    if (section.querySelector('.chapter-toc,.lesson-toc,.chapter-jump,.config-field,.provider-jump')) continue;
    const headings = [...section.querySelectorAll('h3[id]')].filter(heading => !heading.closest('details'));
    if (headings.length < 3) continue;
    const jump = document.createElement('details');
    jump.className = 'reference-jump';
    const summary = document.createElement('summary');
    summary.textContent = jumpLabel + ' · ' + headings.length;
    const list = document.createElement('nav');
    list.setAttribute('aria-label',jumpLabel);
    for (const heading of headings) {
      const link = document.createElement('a');
      link.href = '#' + heading.id;
      link.textContent = heading.textContent.trim();
      list.append(link);
    }
    jump.append(summary, list);
    section.querySelector('h2')?.after(jump);
  }
}
const pal=document.createElement('div');pal.className='palette';
const palPlaceholder = isKo ? '키워드를 입력하여 챕터로 이동...' : (isJa ? 'キーワードを入力して章へジャンプ...' : (isEn ? 'Type keyword to jump to section...' : '输入关键词,跳转到任意章节…'));
const hintSelect = isKo ? '↑↓ 선택' : (isJa ? '↑↓ 選択' : (isEn ? '↑↓ Select' : '↑↓ 选择'));
const hintJump = isKo ? 'Enter 이동' : (isJa ? 'Enter 移動' : (isEn ? 'Enter Jump' : 'Enter 跳转'));
const hintClose = isKo ? 'Esc 닫기' : (isJa ? 'Esc 閉じる' : (isEn ? 'Esc Close' : 'Esc 关闭'));
const hintSwitch = isKo ? '← → 이전/다음' : (isJa ? '← → 前後' : (isEn ? '← → Switch' : '← → 翻章'));
const emptyText = isKo ? '일치하는 챕터가 없습니다' : (isJa ? '一致する章がありません' : (isEn ? 'No matching sections' : '没有匹配的章节'));

pal.innerHTML='<div class="box"><input placeholder="'+palPlaceholder+'"><div class="list"></div>'+
  '<div class="hint"><span>'+hintSelect+'</span><span>'+hintJump+'</span><span>'+hintClose+'</span><span>'+hintSwitch+'</span></div></div>';
document.body.appendChild(pal);
const pin=pal.querySelector('input'),plist=pal.querySelector('.list');
let sel=0,shown=[];
function renderPal(){const q=pin.value.trim().toLowerCase();
  const term=q.replace(/skydrive/g,'skydive');
  shown=items.filter(it=>!term||(it.label+' '+it.group+' '+it.id).toLowerCase().includes(term)).slice(0,40);
  if(sel>=shown.length)sel=Math.max(0,shown.length-1);
  plist.innerHTML=shown.length?shown.map((it,i)=>
    '<div role="option" id="chapter-result-'+i+'" aria-selected="'+(i===sel)+'" class="it'+(i===sel?' sel':'')+'" data-i="'+i+'">'+
    (it.group?escq(it.label):'<b>'+escq(it.label)+'</b>')+
    (it.group?'<span class="g">'+escq(it.group)+'</span>':'')+'</div>').join('')
    :'<div class="empty">'+emptyText+'</div>';
  plist.querySelectorAll('.it').forEach(el=>el.addEventListener('click',()=>go(+el.dataset.i)));
  const s=plist.querySelector('.it.sel');if(s){pin.setAttribute('aria-activedescendant',s.id);s.scrollIntoView({block:'nearest'});}else pin.removeAttribute('aria-activedescendant');}
let paletteOpener=null;
pal.setAttribute('role','dialog');pal.setAttribute('aria-modal','true');pal.setAttribute('aria-label',palPlaceholder);
pin.setAttribute('aria-label',palPlaceholder);pin.setAttribute('role','combobox');pin.setAttribute('aria-controls','chapterResults');pin.setAttribute('aria-expanded','true');pin.setAttribute('aria-autocomplete','list');
plist.id='chapterResults';plist.setAttribute('role','listbox');
function openPal(event){
  paletteOpener=event?.currentTarget || document.activeElement;
  if(sidebar?.classList.contains('open')){
    sidebar.classList.remove('open');
    window.__syncSb?.();
    paletteOpener=menuBtn;
  }
  pal.classList.add('on');
  pin.value='';sel=0;renderPal();pin.focus();
}
function closePal(){pal.classList.remove('on');paletteOpener?.focus({preventScroll:true})}
function go(i){const it=shown[i];if(!it)return;closePal();revealAnchor(it.id)}
pin.addEventListener('input',()=>{sel=0;renderPal()});
pin.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Tab'){e.preventDefault();return;}
  if(e.key==='ArrowDown'){e.preventDefault();if(sel<shown.length-1)sel++;renderPal()}
  else if(e.key==='ArrowUp'){e.preventDefault();if(sel>0)sel--;renderPal()}
  else if(e.key==='Enter'){e.preventDefault();go(sel)}});
pal.addEventListener('click',e=>{if(e.target===pal)closePal()});

/* ---------- 顶栏跳转按钮 ---------- */
const kb=document.createElement('button');kb.className='kbtn';
const jumpPrefix = isKo ? '이동 ' : (isJa ? 'ジャンプ ' : (isEn ? 'Jump ' : '跳转 '));
kb.innerHTML=jumpPrefix+'<span>'+(navigator.platform.indexOf('Mac')>-1?'⌘K':'Ctrl K')+'</span>';
kb.addEventListener('click',openPal);
const tr=$('.topbar .right');tr&&tr.prepend(kb);

/* ---------- 全局键盘 ---------- */
addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented)return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();
    pal.classList.contains('on')?closePal():openPal();return}
  if(e.key==='Escape'){
    if(pal.classList.contains('on')){closePal();return}
    if(lb.classList.contains('on')){lb.classList.remove('on');return}}
  const t=e.target;
  const typing=t.closest('input,textarea,select,button,a,summary,pre,.table-scroll,[contenteditable="true"]');
  if(typing||e.isComposing||e.defaultPrevented||pal.classList.contains('on')||lb.classList.contains('on'))return;
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();
    if(sf&&innerWidth>1080)sf.focus();else openPal();return}
  /* ← → 上一章/下一章 */
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&order.length&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
    e.preventDefault();turnPage(e.key==='ArrowLeft'?-1:1);
  }
});

/* Chapter map: reuse the document's grouping, with the current position in view. */
const chapterTools = document.createElement('div');
chapterTools.className='chapter-tools';
const star = document.createElement('button');
const copyChapter = document.createElement('button');
const saveWarning = document.createElement('small');
saveWarning.setAttribute('role','status');
function chapterKey() {
  const file=location.pathname.split('/').pop().replace(/(?:\.html)?$/,'.html');
  return study.stepKey({href:'topics/'+file+'#'+curPage});
}
function refreshSaved() {
  if (!window.study) return;

  const on=study.saves().includes(chapterKey());
  star.setAttribute('aria-pressed',String(on));
  star.textContent=(on?'★ ':'☆ ')+(on?study.copy.saved:study.copy.bookmark);
  saveWarning.textContent=study.available?'':study.copy.unavailable;
}
if (order.length && window.study) {
  star.type=copyChapter.type='button';
  star.addEventListener('click',()=>study.save(chapterKey(),star.getAttribute('aria-pressed')!=='true'));
  copyChapter.title=study.copy.copyLink;
  copyChapter.setAttribute('aria-label',study.copy.copyLink);
  copyChapter.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l2-2"/></svg>';
  let timer;
  copyChapter.addEventListener('click',async()=>{
    const url=new URL(location.href);
    url.search='';
    url.hash=curPage;
    const standalone=document.getElementById(curPage)?.querySelector('a[rel="bookmark"]');
    const selected=document.getElementById(location.hash.slice(1));
    const link=new URL(standalone?.href||url.href);
    // A specific result can be shared directly. Keep the standalone address
    // only when that fragment is present in its extracted chapter body.
    if (selected?.closest('section[id]')?.id===curPage && selected.matches('summary,h3,h4,.config-field,[data-previous]')) {
      link.hash=selected.id;
    }
    const value=link.href;
    try {
      await navigator.clipboard.writeText(value);
      saveWarning.textContent=study.copy.copied;
      clearTimeout(timer);
      timer=setTimeout(refreshSaved,1900);
    } catch { window.prompt(study.copy.copyLink,value); }
  });
  chapterTools.append(star,copyChapter);
  for(const name of ['pageshow','storage','studychange'])addEventListener(name,refreshSaved);
}

let chapterNav=null,chapterDetails=null,chapterSummary=null;
const chapterText=isKo?'전체 목차':isJa?'すべての章':isEn?'All chapters':'全部章节';
if(order.length){
  chapterNav=document.createElement('nav');chapterNav.className='chapter-navigation';chapterNav.setAttribute('aria-label',chapterText);
  chapterDetails=document.createElement('details');chapterSummary=document.createElement('summary');
  chapterDetails.append(chapterSummary);const map=document.createElement('div');map.className='chapter-map';
  sidebar.querySelectorAll('.nav-group').forEach(group=>{
    const column=document.createElement('div');const title=group.querySelector('.gt,.nav-group-title');
    if(title){const heading=document.createElement('strong');heading.textContent=title.textContent;column.append(heading);}
    group.querySelectorAll('a[href^="#"]').forEach(a=>{const id=a.hash.slice(1);if(!order.includes(id))return;const link=document.createElement('a');link.href=a.hash;link.textContent=String(order.indexOf(id)+1).padStart(2,'0')+' · '+chapterLabel(a);column.append(link);});
    if(column.querySelector('a'))map.append(column);
  });
  chapterDetails.append(map);
  const locationBar=$('.reader-location');
  if (locationBar)chapterNav.append(locationBar);
  chapterNav.append(chapterDetails,chapterTools,saveWarning);
  wrap.before(chapterNav);
  chapterDetails.addEventListener('keydown',e=>{
    if(e.key==='Escape' && chapterDetails.open) {
      chapterDetails.open=false;
      chapterSummary.focus({preventScroll:true});
    }
  });
  chapterDetails.addEventListener('toggle',()=>{
    if(!chapterDetails.open)return;
    const item=map.querySelector('[aria-current="page"]');
    if(item){
      const offset=item.getBoundingClientRect().top-map.getBoundingClientRect().top;
      map.scrollTop+=offset-(map.clientHeight-item.offsetHeight)/2;
    }
  });
  chapterDetails.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();chapterDetails.open=false;revealAnchor(a.hash.slice(1));chapterSummary.focus({preventScroll:true});});
}
function updateChapterNav(){
  if(!chapterNav)return;
  const number=order.indexOf(curPage)+1;
  chapterSummary.textContent=`${number} / ${order.length}`;
  refreshSaved();
  chapterSummary.dataset.label=chapterText;
  chapterSummary.setAttribute('aria-label',`${chapterText} · ${chapterSummary.textContent} · ${labelOf(curPage)}`);
  chapterDetails.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+curPage)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  const active=links.find(a=>a.hash==='#'+curPage);if(active){const box=sidebar.getBoundingClientRect(),item=active.getBoundingClientRect();if(item.bottom>box.bottom-24)sidebar.scrollTop+=item.bottom-box.bottom+24;else if(item.top<box.top+12)sidebar.scrollTop+=item.top-box.top-12;}
}
function restoreChapter(){let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{id=firstId;}revealAnchor(id||firstId,'none');}
addEventListener('popstate',restoreChapter);addEventListener('hashchange',restoreChapter);
/* ---------- 初始化:按 URL 锚点直达对应页 ---------- */
if(order.length){
  let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{hash='';}
  if(hash)revealAnchor(hash,'replace');
  else showPage(firstId,null,'none');
  // Native fragment scrolling happens after the initial layout and can hide
  // the chapter switcher behind the fixed header. Keep deep links precise.
  if (pages[hash]) {
    window.addEventListener('load', () => {
      if (curPage===hash && location.hash==='#'+encodeURIComponent(hash)) {
        scrollTo({top:0,behavior:'instant'});
      }
    }, {once:true});
  }
}
onScroll();
