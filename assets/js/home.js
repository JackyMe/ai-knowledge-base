/* Shared home: locale-specific content remains in the topic registries. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const L = JSON.parse($('#home-strings').textContent);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lang = document.documentElement.lang.split('-')[0];
  const suffix = ['en','ja','ko'].includes(lang) ? '-' + lang : '';
  const external = href => /^https?:\/\//.test(href);
  const attrs = href => external(href) ? ' target="_blank" rel="noopener"' : '';
  const store = {get(key){try{return localStorage.getItem(key)}catch{return null}},set(key,value){try{localStorage.setItem(key,value)}catch{}}};
  const topics = [...TOPICS];
  const priority = ['claude-code-guide','codex-guide','google-ai-ecosystem','prompt-context-engineering','ai-leverage-guide','env-auth-clinic'];
  const rank = t => {const i=priority.findIndex(p=>t.href.split('/').pop().startsWith(p+'.'));return i<0?priority.length:i;};
  topics.sort((a,b)=>rank(a)-rank(b));
  const icon = t => {
    const file=t.href.split('/').pop();
    const paths=file.startsWith('claude')||file.startsWith('codex') ? '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-12-2 14"/>' :
      /google|grok|antigravity/.test(file) ? '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c5 5 5 11 0 16-5-5-5-11 0-16Z"/>' :
      /pencil|image|design/.test(file) ? '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>' :
      /auth|crash/.test(file) ? '<path d="m12 3 9 5v5c0 4-9 8-9 8S3 17 3 13V8l9-5Z"/><path d="m8 12 3 3 5-6"/>' :
      /docker|ops/.test(t.href) ? '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01M11 7h6m-6 10h6"/>' :
      /changelog/.test(file) ? '<path d="M4 8a8 8 0 1 1-1 7M4 3v5h5m3-1v5l3 2"/>' : '<path d="M12 5C8 3 5 3 3 4v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15"/>';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  };
  const grid=$('#grid');
  grid.innerHTML=topics.map(t=>`<article class="topic" data-tag="${esc(t.tag)}">
    <div class="topic-head"><span class="topic-icon" aria-hidden="true">${icon(t)}</span><span class="topic-tag">${esc(t.tag)}</span><a href="${esc(t.href)}" aria-label="${esc(t.title)}">↗</a></div>
    <h3><a href="${esc(t.href)}">${esc(t.title)}</a></h3><p>${esc(t.desc)}</p>
    <div class="topic-bottom"><details><summary>${t.sections.length} ${L.chapterUnit}</summary><div class="chapter-links">${t.sections.map((s,i)=>`${s.group?`<strong class="chapter-group">${esc(s.group)}</strong>`:''}<a href="${esc(s.href||t.href)}${s.id?"#"+esc(s.id):""}"><span class="chapter-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><span>${esc(s.label)}</span></a>`).join('')}</div></details><a href="${esc(t.href)}">${L.read} →</a></div></article>`).join('');
  $('#topicCount').textContent=`${topics.length} ${L.topicUnit} / ${topics.reduce((n,t)=>n+t.sections.length,0)} ${L.chapterUnit}`;
  const tags=[...new Set(topics.map(t=>t.tag))];
  const tabs=$('#tabs');
  tabs.innerHTML=[null,...tags].map((tag,i)=>`<button type="button" class="${i===0?'on':''}" data-index="${i}" aria-pressed="${i===0}"><span>${esc(tag||L.all)}</span><span class="n">${tag?topics.filter(t=>t.tag===tag).length:topics.length}</span></button>`).join('');
  function filter(index, persist=false){
    const tag=index===0?null:tags[index-1];
    tabs.querySelectorAll('button').forEach(b=>{const on=Number(b.dataset.index)===index;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
    grid.querySelectorAll('.topic').forEach(c=>c.hidden=!!tag&&c.dataset.tag!==tag);
    if(persist){const url=new URL(location.href);if(index)url.searchParams.set('category',String(index));else url.searchParams.delete('category');history.replaceState(null,'',url);}
    $('#filterCount').textContent=`${tag||L.all} · ${tag?topics.filter(t=>t.tag===tag).length:topics.length} ${L.topicUnit}`;
  }
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)filter(Number(b.dataset.index),true);});
  const initialCategory=Number(new URL(location.href).searchParams.get('category'));filter(Number.isInteger(initialCategory)&&initialCategory>=0&&initialCategory<=tags.length?initialCategory:0);
  $('#quickref').innerHTML=topics.flatMap(t=>t.sections.filter(s=>s.quick).map(s=>`<a href="${esc(s.href||t.href)}${s.id?"#"+esc(s.id):""}">${esc(s.quickLabel||s.label)} ↗</a>`)).join('');
  $('#paths').innerHTML=PATHS.map((p,i)=>`<details class="path"><summary><span class="path-number">${String(i+1).padStart(2,'0')}</span>${esc(p.title)}</summary><p>${esc(p.desc)}</p><ol>${p.steps.map((s,n)=>`<li><a href="${esc(s.href)}"${attrs(s.href)}><span class="n">${n+1}</span><span>${esc(s.label)}${external(s.href)?' ↗':''}<small>${esc(s.note)}</small></span></a></li>`).join('')}</ol></details>`).join('');
  $('#learnGrid').innerHTML=LEARN.map(l=>`<article class="learn"><span class="learn-tag">${esc(l.tag)}</span><h3><a href="${esc(l.href)}"${attrs(l.href)}>${esc(l.title)} ↗</a></h3><p>${esc(l.desc)}</p><div class="quick">${(l.links||[]).map(k=>`<a href="${esc(k.href)}"${attrs(k.href)}>${esc(k.label)}</a>`).join('')}</div></article>`).join('');
  try{
    const last=JSON.parse(store.get('pkb-last')||'null');
    // Match the full registered path, including multi-page Docker chapters.
    const normalizedPage=last&&last.page.replace(/(?:\.html)?$/,'.html');
    const hit=last&&topics.find(t=>t.href.split('/').pop()===normalizedPage || t.sections.some(s=>s.href?.split('/').pop()===normalizedPage));
    if(hit&&store.get('pkb-resume-dismissed')!==String(last.ts)){
      const path=hit.href.includes('/docker/')?'topics/docker/'+normalizedPage:hit.href;
      $('#resume').hidden=false;$('#resumeLink').href=path+'#'+encodeURIComponent(last.anchor||'');
      $('#resumeLabel').textContent=[last.doc,last.label].filter(Boolean).join(' › ');
      $('#resumeClose').addEventListener('click',()=>{store.set('pkb-resume-dismissed',String(last.ts));$('#resume').hidden=true;});
    }
  }catch{}
  const index=[];const byHref=new Map(topics.map(t=>[t.href,t]));
  topics.forEach(t=>t.sections.forEach(s=>{if(s.href)byHref.set(s.href,{...t,href:s.href});}));
  topics.forEach(t=>{
    const keywords=t.keywords||'';
    index.push({topic:t,label:t.title,id:'',text:`${t.title} ${t.desc} ${t.tag} ${keywords}`.toLowerCase(),isTopic:true});
    t.sections.forEach(s=>index.push({topic:s.href?{...t,href:s.href}:t,label:s.label,id:s.id,text:`${s.label} ${t.title}`.toLowerCase()}));
  });
  LEARN.forEach(t=>index.push({topic:t,label:t.title,id:'',text:`${t.title} ${t.desc} ${t.tag}`.toLowerCase(),isTopic:true}));
  let state='idle',selected=0,shown=[];
  const q=$('#q'),results=$('#results'),browse=$('#browse'),status=$('#searchStatus');
  results.removeAttribute('aria-live');
  function saveQuery(){const url=new URL(location.href);const value=q.value.trim();if(value)url.searchParams.set('q',value);else url.searchParams.delete('q');if(url.href!==location.href)history.replaceState(null,'',url);}
  function ensureContent(){
    if(state!=='idle')return;state='loading';status.textContent=L.loading;
    const script=document.createElement('script');script.src=`assets/js/search-index${suffix}.js`;
    const markUnavailable=()=>{state='error';if(q.value.trim())search();};
    script.onload=()=>{
      if(typeof CONTENT_INDEX==='undefined'||!Array.isArray(CONTENT_INDEX)){markUnavailable();return;}
      CONTENT_INDEX.forEach(c=>{const topic=byHref.get(c.href);if(topic)index.push({topic,label:c.label,id:c.id,raw:c.text,text:`${c.label} ${c.text}`.toLowerCase()});});
      state='ready';status.textContent='';if(q.value.trim())search();
    };
    script.onerror=markUnavailable;document.body.appendChild(script);
  }
  function highlight(text,term){const pos=text.toLowerCase().indexOf(term);return pos<0?esc(text):esc(text.slice(0,pos))+'<mark>'+esc(text.slice(pos,pos+term.length))+'</mark>'+esc(text.slice(pos+term.length));}
  function snippet(text,term){const pos=text.toLowerCase().indexOf(term);const start=Math.max(0,pos-45);const end=Math.min(text.length,Math.max(0,pos)+110);return (start?'…':'')+highlight(text.slice(start,end),term)+(end<text.length?'…':'');}
  function fuzzy(text,query){let at=-1,first=-1;for(const ch of query){at=text.indexOf(ch,at+1);if(at<0)return false;if(first<0)first=at;}return at-first<Math.max(12,query.length*5);}
  function selectResult(){results.querySelectorAll('.res').forEach((r,i)=>r.classList.toggle('sel',i===selected));const item=results.querySelector('.res.sel');if(item)item.scrollIntoView({block:'nearest'});}
  function search(){
    const query=q.value.trim().toLowerCase();$('#clearSearch').hidden=!q.value;
    saveQuery();
    document.body.classList.toggle('is-searching',!!query);
    if(!query){results.hidden=true;browse.hidden=false;shown=[];status.textContent='';return;}
    status.textContent=state==='loading'?L.loading:state==='error'?L.error:'';
    ensureContent();const terms=query.split(/\s+/);const matches=new Map();
    for(const item of index){
      if(!terms.every(t=>item.text.includes(t)))continue;
      const key=item.topic.href+'#'+item.id;
      const titleMatch=terms.every(t=>item.label.toLowerCase().includes(t));
      const score=(titleMatch?200:0)+(item.isTopic?20:0)+(item.raw?10:0);
      if(!matches.has(key)||matches.get(key).score<score)matches.set(key,{...item,score});
    }
    if(matches.size<8&&query.replace(/\s/g,'').length>=2){
      for(const item of index){const key=item.topic.href+'#'+item.id;if(matches.has(key)||item.raw)continue;
        if(fuzzy(item.label.toLowerCase(),query.replace(/\s/g,'')))matches.set(key,{...item,score:-1,related:true});
      }
    }
    shown=[...matches.values()].sort((a,b)=>b.score-a.score).slice(0,40);selected=Math.min(selected,Math.max(0,shown.length-1));
    if(state==='ready')status.textContent=`${matches.size} ${L.resultUnit}`;
    results.hidden=false;browse.hidden=true;
    results.innerHTML=`<div class="result-heading"><h2>${L.results} <small>· ${matches.size} ${L.resultUnit}${matches.size>40?' (40)':''}</small></h2><button class="text-button" type="button" data-clear>${L.back} ↗</button></div>`+(shown.length?shown.map((it,i)=>`<a class="res${i===selected?' sel':''}" href="${esc(it.topic.href)}${it.id?'#'+esc(it.id):''}"${attrs(it.topic.href)}><small>${esc(it.topic.tag)} · ${esc(it.topic.title)}${it.related?' · '+L.fuzzy:''}${external(it.topic.href)?' · '+L.external+' ↗':''}</small><h3>${highlight(it.label,terms[0])}</h3>${it.raw?'<p>'+snippet(it.raw,terms[0])+'</p>':''}</a>`).join(''):`<div class="res-empty"><strong>${state==='loading'?L.loading:L.empty}</strong><p>${L.emptyHint}</p><button class="text-button" type="button" data-clear>${L.back} →</button></div>`);
  }
  function clear(){q.value='';selected=0;search();q.focus();}
  $('#clearSearch').addEventListener('click',clear);results.addEventListener('click',e=>{if(e.target.closest('[data-clear]'))clear();});
  q.addEventListener('focus',ensureContent,{once:true});q.addEventListener('input',()=>{selected=0;search();});
  q.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();selected=Math.max(0,Math.min(shown.length-1,selected+(e.key==='ArrowDown'?1:-1)));selectResult();}
    else if(e.key==='Enter'){e.preventDefault();results.querySelectorAll('.res')[selected]?.click();}
    else if(e.key==='Escape'){clear();q.blur();}
  });
  $('#hot').insertAdjacentHTML('beforeend',[L.hot1,L.hot2,L.hot3,'MCP'].map(t=>`<button type="button">${esc(t)}</button>`).join(''));
  $('#hot').addEventListener('click',e=>{const b=e.target.closest('button');if(b){q.value=b.textContent;selected=0;search();q.focus();}});
  document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();q.focus();q.select();}});
  document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>{q.value='';search();setActiveNav(a);}));
  function restoreBrowse(){const url=new URL(location.href);q.value=url.searchParams.get('q')||'';selected=0;const category=Number(url.searchParams.get('category'));filter(Number.isInteger(category)&&category>=0&&category<=tags.length?category:0);search();}
  window.addEventListener('popstate',restoreBrowse);
  restoreBrowse();
  const navLinks=[...document.querySelectorAll('.main-nav a')];
  function setActiveNav(active){navLinks.forEach(a=>{a.classList.toggle('active',a===active);if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
  const up=document.createElement('button');up.className='to-top';up.type='button';up.textContent='↑';up.hidden=true;up.setAttribute('aria-label',({zh:'返回顶部',en:'Back to top',ja:'ページ先頭へ',ko:'맨 위로'})[lang]||'Back to top');document.body.append(up);
  up.addEventListener('click',()=>{window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});$('#pageTitle').tabIndex=-1;$('#pageTitle').focus({preventScroll:true});});
  let scrollPending=false;
  function updatePosition(){up.hidden=window.scrollY<600;if(!browse.hidden){let active=navLinks[0];for(const a of navLinks){if(document.querySelector(a.hash)?.getBoundingClientRect().top<=160)active=a;}setActiveNav(active);}scrollPending=false;}
  window.addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(updatePosition);}},{passive:true});updatePosition();
})();
