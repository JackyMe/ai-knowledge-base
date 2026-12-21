/* Enhancements scoped to the Codex and Claude guides. Content remains in HTML. */
(() => {
  const lang=document.documentElement.lang.split('-')[0];
  // Preserve table semantics and add readable labels for the mobile card layout.
  document.querySelectorAll('.wrap table').forEach(table=>{
    const headers=[...table.querySelectorAll('thead th')];
    if(!headers.length || table.querySelector('[rowspan],[colspan]'))return;
    table.classList.add('guide-table');
    table.dataset.columns=String(headers.length);
    table.setAttribute('role','table');
    table.querySelectorAll('thead,tbody').forEach(el=>el.setAttribute('role','rowgroup'));
    table.querySelectorAll('tr').forEach(el=>el.setAttribute('role','row'));
    headers.forEach(h=>{h.scope='col';h.setAttribute('role','columnheader');});
    table.querySelectorAll('tbody tr').forEach(row=>{
      [...row.cells].forEach((cell,i)=>{cell.dataset.label=headers[i]?.textContent.trim()||'';cell.setAttribute('role','cell');});
    });
  });

  // Move the existing copy button outside the scrollable code, retaining its handler.
  document.querySelectorAll('.wrap pre').forEach(pre=>{
    const code=pre.querySelector('code');
    if(!code || pre.closest('.code-frame'))return;
    const frame=document.createElement('div');frame.className='code-frame';
    const toolbar=document.createElement('div');toolbar.className='code-toolbar';
    const label=document.createElement('span');label.className='code-language';
    label.textContent=[...code.classList].find(c=>c.startsWith('language-'))?.slice(9)||'code';
    toolbar.append(label);
    const copy=pre.querySelector('.copy-btn');if(copy)toolbar.append(copy);
    pre.before(frame);frame.append(toolbar,pre);
    pre.tabIndex=0;pre.setAttribute('aria-label',label.textContent);
  });

  // Long chapters get a compact local navigator; it never adds another page.
  const jumpText={zh:'本章导航',en:'In this chapter',ja:'この章の内容',ko:'이 장의 내용'}[lang]||'In this chapter';
  document.querySelectorAll('.wrap>section').forEach(section=>{
    if(section.id==='config-reference'||section.querySelector('.chapter-toc,.provider-jump'))return;
    const headings=[...section.querySelectorAll('h3,h4')];
    if(headings.length<3)return;
    const details=document.createElement('details');details.className='chapter-jump';
    const summary=document.createElement('summary');summary.textContent=`${jumpText} · ${headings.length}`;
    const nav=document.createElement('nav');nav.setAttribute('aria-label',jumpText);
    headings.forEach(heading=>{
      const button=document.createElement('button');button.type='button';button.textContent=heading.textContent;
      button.addEventListener('click',()=>{
        details.open=false;heading.tabIndex=-1;heading.focus({preventScroll:true});
        heading.scrollIntoView({block:'start',behavior:'instant'});
      });
      nav.append(button);
    });
    details.append(summary,nav);
    const intro=section.querySelector(':scope>.chapter-key,:scope>.chapter-intro')||section.querySelector('h2');
    intro.after(details);
  });

  function openTarget(id){
    const target=document.getElementById(id);if(!target)return;
    for(let node=target;node;node=node.parentElement){if(node.tagName==='DETAILS')node.open=true;}
  }
  // Open collapsed ancestors before shared pagination resolves an internal link.
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(link){try{openTarget(decodeURIComponent(link.hash.slice(1)));}catch{}}
  },true);
  function fromHash(){
    let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    if(!id)return;
    openTarget(id);
    if(typeof revealAnchor==='function')revealAnchor(id,'none');
  }
  addEventListener('hashchange',fromHash);
  fromHash();

  // Keep the selected chapter in view within the independently scrolling sidebar.
  const nav=document.getElementById('sidebar');
  function locateChapter(){
    const active=nav?.querySelector('[aria-current="page"]');if(!active)return;
    const box=nav.getBoundingClientRect(),item=active.getBoundingClientRect();
    if(item.bottom>box.bottom-24)nav.scrollTop+=item.bottom-box.bottom+24;
    else if(item.top<box.top+12)nav.scrollTop+=item.top-box.top-12;
  }
  if(nav)new MutationObserver(locateChapter).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});
  locateChapter();

  // Arrow keys inside code/table scrollers must not turn the entire chapter.
  document.addEventListener('keydown',event=>{
    if(['ArrowLeft','ArrowRight'].includes(event.key) && event.target.closest('pre,.table-scroll,summary'))event.stopPropagation();
  },true);
})();
