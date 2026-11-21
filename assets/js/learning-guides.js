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
  const records=[];
  document.querySelectorAll('section').forEach(section=>{
    const title=section.querySelector('h2').textContent;
    let target=section.id,heading=title;
    section.querySelectorAll('.lesson-content h3,.lesson-content h4,.lesson-content summary,.lesson-content p,.lesson-content li,.lesson-content pre,.lesson-content tr').forEach(node=>{
      if(node.matches('h3,h4,summary')){target=node.id;heading=node.textContent;}
      if(node.matches('li')&&node.querySelector('p,pre,li'))return;
      const text=node.textContent.replace(/\s+/g,' ').trim();
      if(text)records.push({title,heading,target,text});
    });
  });
  function runSearch(){
    const query=search.value.trim().toLocaleLowerCase();
    results.replaceChildren();results.hidden=!query;
    if(!query){status.textContent='搜索本套指南全部正文，包括折叠内容。';return;}
    const terms=query.split(/\s+/).filter(Boolean),seen=new Set();
    const relevance=record=>terms.reduce((score,term)=>score+(record.heading.toLocaleLowerCase().includes(term)?6:0)+(record.title.toLocaleLowerCase().includes(term)?3:0)+(record.text.toLocaleLowerCase().includes(term)?1:0),0);
    const matches=[...records].sort((a,b)=>relevance(b)-relevance(a)).filter(record=>{
      const haystack=(record.title+' '+record.heading+' '+record.text).toLocaleLowerCase();
      if(!terms.every(term=>haystack.includes(term))||seen.has(record.target))return false;
      seen.add(record.target);return true;
    });
    status.textContent=matches.length?`找到 ${matches.length} 处内容${matches.length>12?'，显示前 12 处；可增加关键词缩小范围':''}。点击直接定位。`:'没有找到。试试模型名、错误码或配置字段，例如 Kimi、401、env_key。';
    for(const record of matches.slice(0,12)){
      const link=document.createElement('a');link.href='#'+record.target;
      const title=document.createElement('strong');title.textContent=record.title+' › '+record.heading;
      const snippet=document.createElement('span');
      const at=record.text.toLocaleLowerCase().indexOf(terms[0]);
      const start=Math.max(0,at-35);
      snippet.textContent=(start?'…':'')+record.text.slice(start,start+160)+(record.text.length>start+160?'…':'');
      link.append(title,snippet);results.append(link);
    }
  }
  search.addEventListener('input',runSearch);
  document.getElementById('clearGuideSearch').addEventListener('click',()=>{search.value='';runSearch();search.focus();});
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
