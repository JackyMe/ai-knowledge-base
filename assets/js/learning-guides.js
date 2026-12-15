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
  const records = [];
  document.querySelectorAll('section').forEach(section => {
    const title = section.querySelector('h2').textContent.trim();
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
      const fields = [heading, title, text].map(value => value.toLowerCase());
      if (text) records.push({title, heading, target, text, fields});
    }
  });

  function runSearch() {
    const query = search.value.trim().toLowerCase();
    results.replaceChildren();
    results.hidden = !query;
    clear.hidden = !search.value;
    status.textContent = '';
    if (!query) return;
    const terms = query.split(/\s+/);
    const best = new Map();
    for (const record of records) {
      const [heading, title, text] = record.fields;
      let score = 0;
      for (const term of terms) {
        const weight = (heading.includes(term) ? 6 : 0) + (title.includes(term) ? 3 : 0) + (text.includes(term) ? 1 : 0);
        if (!weight) { score = 0; break; }
        score += weight;
      }
      if (score > (best.get(record.target)?.score || 0)) best.set(record.target, {record,score});
    }
    const matches = [...best.values()].sort((a,b) => b.score-a.score);
    status.textContent = matches.length ? `找到 ${matches.length} 处内容` : '没有找到。试试模型名、错误码或配置字段。';
    function append(start) {
      const batch = matches.slice(start, start + 10);
      for (const {record} of batch) {
        const link = document.createElement('a');
        link.href = '#' + record.target;
        const title = document.createElement('strong');
        title.textContent = [record.title,record.heading].filter(Boolean).join(' › ');
        const snippet = document.createElement('span');
        const offsets = terms.map(term => record.fields[2].indexOf(term)).filter(offset => offset >= 0);
        const at = Math.max(0, (offsets.length ? Math.min(...offsets) : 0) - 35);
        snippet.textContent = (at ? '…' : '') + record.text.slice(at,at+150) + (record.text.length>at+150 ? '…' : '');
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
    if (event.key === 'Enter') results.querySelector('a')?.click();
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
  const boxes=[...document.querySelectorAll('[data-lesson]')];
  const key='learning-guide-v2:'+course;
  const progress=document.getElementById('courseProgress');
  const bar=document.getElementById('courseProgressBar');
  let completed=new Set(),storageAvailable=true;
  try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(data))completed=new Set(data.filter(x=>typeof x==='string'));}catch{storageAvailable=false;}
  function refresh(){
    let count=0;
    boxes.forEach(box=>{
      box.checked=completed.has(box.dataset.lesson);if(box.checked)count++;
      document.querySelector('.sidebar a[href="#'+box.dataset.lesson+'"]')?.classList.toggle('lesson-done',box.checked);
    });
    progress.textContent=`${count} / ${boxes.length} 章已完成${storageAvailable?'':'（本次会话）'}`;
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
    if(box.checked)completed.add(box.dataset.lesson);else completed.delete(box.dataset.lesson);
    try{localStorage.setItem(key,JSON.stringify([...completed]));}catch{storageAvailable=false;}
    refresh();
  }));
  refresh();
  document.querySelectorAll('[data-reviewed]').forEach(el=>{
    const days=Math.floor((Date.now()-Date.parse(el.dataset.reviewed+'T00:00:00+08:00'))/86400000);
    if(days>30)el.textContent=`资料核对于 ${el.dataset.reviewed}，距今 ${days} 天。配置、认证和可用功能可能变化，请先检查本章官方来源。`;
  });
})();
