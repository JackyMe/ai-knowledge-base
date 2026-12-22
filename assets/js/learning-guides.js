/* Only personal learning progress is stored. No remote requests or analytics. */
(() => {
  // Older links to the first lesson should open the course introduction.
  window.addEventListener('load',()=>{if(location.hash==='#learning-paths')scrollTo({top:0,behavior:'instant'});},{once:true});
  const course=document.body.dataset.course;
  if(!course)return;
  // Search complete lesson content; collapsed references remain discoverable.
  const search=document.getElementById('guideSearch');
  const results=document.getElementById('guideSearchResults');
  const status=document.getElementById('guideSearchStatus');
  const clear = document.getElementById('clearGuideSearch');
  const lookup = window.LibrarySearch || {
    prepare: item=>({...item,originalHeading:item.heading}),
    parse: query=>({terms:[query]}),
    rank: (items,{terms:[text]})=>items.filter(item=>
      [item.label,item.heading,item.raw].some(value=>value?.toLowerCase().includes(text)))
      .sort((a,b)=>Number(b.label.toLowerCase().includes(text))-Number(a.label.toLowerCase().includes(text)))
  };
  const records = [];
  const topic={href:'topics/'+course+'-guide.html',title:course==='codex'?'Codex':'Claude Code'};
  document.querySelectorAll('section').forEach(section => {
    const title = section.querySelector('h2').textContent.trim();
    if (section.id==='config-reference') {
      for (const item of section.querySelectorAll('[data-search-entry],[data-previous]')) {
        const key=item.querySelector('code').textContent;
        const text=item.querySelector('p')?.textContent || title;
        records.push(lookup.prepare({topic,id:item.id,target:item.id,label:key,heading:title,raw:key+' '+text}));
      }
      records.push(lookup.prepare({topic,id:section.id,target:section.id,label:title,raw:title+' '+section.querySelector('.lesson-content>p').textContent}));
      return;
    }
    let target = section.id, heading = '';
    const nodes = section.querySelectorAll('.lesson-content :is(h3,h4,summary,p,li,pre,tr)');
    for (const node of nodes) {
      if (node.matches('h3,h4,summary')) {
        target = node.id;
        heading = node.textContent.trim();
      }
      if (node.matches('li') && node.querySelector('p,pre,li')) continue;
      const text = (node.querySelector('code') && node.matches('pre') ? node.querySelector('code') : node)
        .textContent.replace(/\s+/g, ' ').trim();
      if(text)records.push(lookup.prepare({topic,id:section.id,label:title,heading,target,raw:text}));
    }
  });

  // A direct command or key search should also find the matching quick action.
  // Each course contains only its own action index. There is no extra HTTP request.
  const actionData=document.getElementById('course-actions');
  const actions=actionData&&window.ShortcutSearch?
    JSON.parse(actionData.textContent).map(fields=>ShortcutSearch.prepare(course,fields)):[];
  function deskLinks(query,lessons){
    if(!actions.length)return lessons;
    const parsed=ShortcutSearch.parse(query);
    if(parsed.tool&&parsed.tool!==course)return lessons;
    const scoped=parsed.tool?query:topic.title+' '+query;
    const hits=ShortcutSearch.home(actions,scoped);
    const extra=hits.results.map(r=>{
      let label=r.title, raw=r.how;
      if(r.overview){
        label=r.id==='gems'?'彩蛋与妙用':'命令与快捷键';
        raw='按终端、桌面应用和编辑器筛选，查看操作方法和适用条件。';
      }else if(r.kind!=='prompt'&&r.action.length<48)label=r.action+' · '+label;
      return {url:'shortcuts.html'+(r.queryPart||'')+'#'+r.id,label:'速查 · '+label,raw};
    });
    if(hits.priority)return extra.slice(0,5).concat(lessons);
    return lessons.concat(extra.slice(0,3));
  }
  function runSearch() {
    const query = search.value.trim().toLowerCase();
    results.replaceChildren();
    results.hidden = !query;
    clear.hidden = !search.value;
    status.textContent = '';
    if (!query) return;
    const parsed=lookup.parse(query,'zh');
    const terms=parsed.terms;
    const best=new Map();
    for(const record of lookup.rank(records,parsed)) {
      if(!best.has(record.target))best.set(record.target,record);
    }
    // Prefer the actual section over the course map when the same words occur in both.
    const matches=deskLinks(query,[...best.values()]);
    status.textContent = matches.length ? `找到 ${matches.length} 处内容` : '没有找到。试试模型名、错误码或配置字段。';
    function append(start) {
      const batch = matches.slice(start, start + 10);
      for (const record of batch) {
        const link = document.createElement('a');
        link.href = record.url || '#' + record.target;
        const title = document.createElement('strong');
        title.textContent = [record.label,record.originalHeading].filter(Boolean).join(' › ');
        const snippet = document.createElement('span');
        const offsets = terms.map(term => record.raw.toLowerCase().indexOf(term)).filter(offset => offset >= 0);
        const at = Math.max(0, (offsets.length ? Math.min(...offsets) : 0) - 35);
        snippet.textContent = (at ? '…' : '') + record.raw.slice(at,at+150) + (record.raw.length>at+150 ? '…' : '');
        link.append(title, snippet);
        results.append(link);
      }
      const next = start + batch.length;
      if (next < matches.length) {
        const more = document.createElement('button');
        more.type = 'button';
        more.textContent = `显示更多（${next} / ${matches.length}）`;
        more.onclick = () => { more.remove(); append(next); results.children[next]?.focus(); };
        results.append(more);
      }
    }
    append(0);
  }
  search.addEventListener('input', runSearch);
  search.addEventListener('keydown', event => {
    if (event.isComposing || event.keyCode === 229 || results.hidden) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      results.querySelector('a')?.focus();
    }
    if (event.key === 'Enter') { event.preventDefault();results.querySelector('a')?.click(); }
    if (event.key === 'Escape') clear.click();
  });
  clear.addEventListener('click', () => { search.value = ''; runSearch(); search.focus(); });
  function focusSearch() {
    if (location.hash === '#course-finder') search.focus({preventScroll:true});
  }
  document.addEventListener('click', event => {
    if (event.target.closest('a[href="#course-finder"]')) focusSearch();
    const menu = document.querySelector('.guide-languages[open]');
    if (menu && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    const menu = document.querySelector('.guide-languages[open]');
    if (event.key === 'Escape' && menu) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  window.addEventListener('hashchange', focusSearch);
  focusSearch();
  const wide = matchMedia('(min-width: 1240px)');
  const outlines=[...document.querySelectorAll('.lesson-toc')];
  for (const outline of outlines) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent='本章目录 · '+outline.querySelectorAll('a').length;
    button.setAttribute('aria-expanded','false');
    button.addEventListener('click',()=>{
      const open=outline.dataset.open!=='true';
      outline.dataset.open=String(open);
      button.setAttribute('aria-expanded',String(open));
    });
    outline.prepend(button);
  }
  let destinations=[],last=null,scheduled=false;
  function highlightSection(){
    scheduled=false;
    if (!wide.matches || !destinations.length) return;
    let current=destinations[0].link;
    for (const {link,node} of destinations) {
      if(node?.getClientRects().length && node.getBoundingClientRect().top<150) current=link;
    }
    if(current===last)return;
    last?.removeAttribute('aria-current');
    last=current;
    last.setAttribute('aria-current','location');
    const box=current.closest('.lesson-toc');
    if (current.offsetTop<box.scrollTop || current.offsetTop+current.offsetHeight>box.scrollTop+box.clientHeight) {
      box.scrollTop=current.offsetTop-20;
    }
  }
  function loadOutline(){
    const visible=outlines.find(toc=>!toc.closest('.page-hidden'));
    destinations=visible?[...visible.querySelectorAll('a')].map(link=>({link,node:document.getElementById(link.hash.slice(1))})):[];
    highlightSection();
  }
  document.addEventListener('chapterchange',loadOutline);
  window.addEventListener('resize',loadOutline);
  window.addEventListener('scroll',()=>{if(!scheduled && destinations.length){scheduled=true;requestAnimationFrame(highlightSection);}}, {passive:true});
  loadOutline();
  const boxes=[...document.querySelectorAll('[data-lesson]')];
  const key='learning-guide-v2:'+course;
  const progress=document.getElementById('courseProgress');
  const bar=document.getElementById('courseProgressBar');
  let completed=window.study?.lessonIds(key) || new Set();
  if(!window.study)progress.parentElement.querySelector('small').textContent='当前页可勾选，刷新后会丢失';
  function refresh(){
    let count=0;
    boxes.forEach(box=>{
      box.checked=completed.has(box.dataset.lesson);if(box.checked)count++;
      document.querySelector('.sidebar a[href="#'+box.dataset.lesson+'"]')?.classList.toggle('lesson-done',box.checked);
    });
    progress.textContent=`${count} / ${boxes.length} 章已完成${window.study?.available?'':'（本次会话）'}`;
    bar.value=count;
    const next = boxes.find(box => !box.checked && !['learning-paths','overview','mental-model'].includes(box.dataset.lesson))
      || boxes.find(box => !box.checked);
    const start = document.getElementById('courseStart');
    if (count && next) {
      start.href = '#' + next.dataset.lesson;
      start.textContent = '继续学习 · ' + next.closest('section').querySelector('h2').textContent + ' →';
    } else {
      start.href = count ? '#course-map' : '#first-task';
      start.textContent = count ? '回顾全部章节 →' : '开始第一个练习 →';
    }
  }
  boxes.forEach(box=>box.addEventListener('change',()=>{
    if(window.study)completed=study.lessonIds(key);
    if(box.checked)completed.add(box.dataset.lesson);else completed.delete(box.dataset.lesson);
    if(window.study)study.write(key,[...completed]);
    else refresh();
  }));
  function syncCourse(){if(window.study)completed=study.lessonIds(key);refresh();}
  addEventListener('storage',event=>{if(!event.key||event.key===key)syncCourse();});
  addEventListener('studychange',syncCourse);
  addEventListener('pageshow',syncCourse);
  refresh();
  document.querySelectorAll('[data-reviewed]').forEach(el=>{
    const days=Math.floor((Date.now()-Date.parse(el.dataset.reviewed+'T00:00:00+08:00'))/86400000);
    if(days>30)el.textContent=`资料核对于 ${el.dataset.reviewed}，距今 ${days} 天。配置、认证和可用功能可能变化，请先检查本章官方来源。`;
  });
})();
