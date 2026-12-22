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
  // If the registry didn't load, rebuild the searchable index from visible links.
  function readTopic(card) {
    const link=card.querySelector('h3 a');
    const sections=[...card.querySelectorAll('.chapter-links a')].map(a=>{
      const [href,id='']=a.getAttribute('href').split('#');
      return {label:a.textContent,href,id};
    });
    return {href:link.getAttribute('href'),title:link.textContent,desc:card.querySelector('p').textContent,
      tag:card.dataset.tag || L.topics,sections};
  }
  const topics = typeof TOPICS !== 'undefined' ? [...TOPICS] : [...document.querySelectorAll('#grid article')].map(readTopic);
  const paths = typeof PATHS !== 'undefined' ? PATHS : [];
  const enhancedPaths = window.study && paths.length;
  const priority = ['codex-guide','claude-code-guide','shortcuts','ai-leverage-guide','workshop','field-guide','prompt-context-engineering','env-auth-clinic','google-ai-ecosystem'];
  const rank = t => {const i=priority.findIndex(p=>t.href.split('/').pop().startsWith(p+'.'));return i<0?priority.length:i;};
  topics.sort((a,b)=>rank(a)-rank(b));
  const icon = t => {
    const file=t.href.split('/').pop();
    const paths=file.startsWith('workshop') ? '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h4"/>' :
      file.startsWith('claude')||file.startsWith('codex') ? '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-12-2 14"/>' :
      /google|grok|antigravity/.test(file) ? '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c5 5 5 11 0 16-5-5-5-11 0-16Z"/>' :
      /pencil|image|design/.test(file) ? '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>' :
      /auth|crash/.test(file) ? '<path d="m12 3 9 5v5c0 4-9 8-9 8S3 17 3 13V8l9-5Z"/><path d="m8 12 3 3 5-6"/>' :
      /docker|ops/.test(t.href) ? '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01M11 7h6m-6 10h6"/>' :
      /changelog/.test(file) ? '<path d="M4 8a8 8 0 1 1-1 7M4 3v5h5m3-1v5l3 2"/>' : '<path d="M12 5C8 3 5 3 3 4v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15"/>';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  };
  function shortcuts(topic) {
    const links = topic.sections.filter(section => section.quick).slice(0, 4);
    if (!links.length) return '';
    return '<div class="topic-shortcuts">' + links.map(section =>
      `<a href="${esc(section.href || topic.href)}#${esc(section.id)}">${esc(section.quickLabel || section.label)}</a>`
    ).join('') + '</div>';
  }
  const grid=$('#grid');
  grid.innerHTML=topics.map(t=>`<article class="topic" data-tag="${esc(t.tag)}">
    <div class="topic-head"><span class="topic-icon" aria-hidden="true">${icon(t)}</span><span class="topic-tag">${esc(t.tag)}</span><span aria-hidden="true" class="topic-arrow">↗</span></div>
    <h3><a href="${esc(t.href)}">${esc(t.title)}</a></h3><p>${esc(t.desc)}</p>${shortcuts(t)}
    <div class="topic-bottom"><details><summary>${t.sections.length} ${L.chapterUnit}</summary><div class="chapter-links">${t.sections.map((s,i)=>`${s.group?`<strong class="chapter-group">${esc(s.group)}</strong>`:''}<a href="${esc(s.href||t.href)}${s.id?"#"+esc(s.id):""}"><span class="chapter-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><span>${esc(s.label)}</span></a>`).join('')}</div></details><a href="${esc(t.href)}">${L.read} →</a></div></article>`).join('');
  $('#topicCount').textContent=`${topics.length} ${L.topicUnit} / ${topics.reduce((n,t)=>n+t.sections.length,0)} ${L.chapterUnit}`;
  // Keep existing category URLs stable even when the display order changes.
  const tagOrder = ['claude-code-guide','prompt-context-engineering','env-auth-clinic',
    'pencil-docs-zh','ai-browser-computer-use','toolchain-changelog','ops-basics','workshop'];
  const tags = [...new Set(tagOrder.map(slug =>
    topics.find(t => t.href.startsWith('topics/' + slug + '.'))?.tag
  ).filter(Boolean).concat(topics.map(t => t.tag)))];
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
  $('#quickref').innerHTML = topics.flatMap(topic => {
    const tool = topic.href.includes('claude-code-guide') ? 'Claude' : topic.href.includes('codex-guide') ? 'Codex' : '';
    return topic.sections.filter(section => section.quick).map(section => {
      const label = (tool ? tool + ' · ' : '') + (section.quickLabel || section.label);
      return `<a href="${esc(section.href || topic.href)}#${esc(section.id)}">${esc(label)} ↗</a>`;
    });
  }).join('');
  $('#quickref').closest('.quick-panel').hidden = !$('#quickref').childElementCount;
  const routes = $('#paths');
  const routeButtons = document.createElement('div');
  routeButtons.className = 'route-choices';
  routeButtons.setAttribute('role', 'group');
  routeButtons.setAttribute('aria-label', L.paths);
  const routePlan = document.createElement('div');
  routePlan.className = 'route-plan';
  routePlan.id = 'selectedRoute';
  if (enhancedPaths) routes.replaceChildren(routeButtons, routePlan);
  let currentRoute;
  function showRoute(id) {
    if (!enhancedPaths) return;
    const route = paths.find(item => item.id === id) || paths[0];
    currentRoute = route;
    const done = study.done(route);
    const next = route.steps.find(step=>!done.has(study.stepKey(step)));
    for (const button of routeButtons.children) {
      const on = button.dataset.route === route.id;
      button.setAttribute('aria-pressed',String(on));
      const path = paths.find(r=>r.id===button.dataset.route);
      button.classList.toggle('has-progress',study.done(path).size>0);
    }
    const steps = route.steps.map((step,i) => {
      const finished = done.has(study.stepKey(step));
      return `<li class="${finished?'complete':''}"><a href="${esc(study.routeHref(route,step,location.href))}">
        <span class="step-number" aria-label="${finished?study.copy.doneLabel:i+1}">${finished?'✓':String(i+1).padStart(2,'0')}</span>
        <span><strong>${esc(step.label)}</strong><small>${esc(step.note)}</small></span>
        <span class="step-arrow" aria-hidden="true">↗</span></a></li>`;
    });
    const label=done.size?(next?study.copy.resume:study.copy.review):L.begin;
    const target=next||route.steps[0];
    routePlan.innerHTML = `<div class="route-intro"><div>
      <p>${esc(route.desc)}</p><div class="progress-line">
        <progress aria-label="${study.copy.doneLabel}" max="${steps.length}" value="${done.size}"></progress>
        <span>${done.size} / ${steps.length} ${study.copy.doneLabel}</span>
      </div></div><a class="route-start" href="${esc(study.routeHref(route,target,location.href))}">${label} <span aria-hidden="true">→</span></a></div>
      <ol style="--steps:${steps.length}">${steps.join('')}</ol>`;
  }
  if (enhancedPaths) for (const route of paths) {
    const button = document.createElement('button');
    button.type='button';
    button.textContent=route.title;
    button.dataset.route=route.id;
    button.setAttribute('aria-controls',routePlan.id);
    button.addEventListener('click',()=>{
      const url=new URL(location.href);
      url.searchParams.set('route',route.id);
      history.replaceState(null,'',url);
      showRoute(route.id);
    });
    routeButtons.append(button);
  }
  const shelf=$('#saved');
  const deskTopic=topics.find(t=>t.href.startsWith('topics/shortcuts.'));
  const actionRows=[];
  const deskLabels=JSON.parse($('#desk-labels')?.textContent||'{}');
  function shortcutHeading(row){
    if(row.compare)return [deskLabels.modes?.compare,deskLabels.compare?.[row.compare]].filter(Boolean).join(' · ');
    if(row.overview){
      const params=new URLSearchParams(row.queryPart||'');
      const tool=deskTitles[row.tool]||deskTopic.title;
      const kind=deskLabels.kind?.[params.get('kind')];
      const surface=deskLabels.surface?.[params.get('surface')];
      return [tool,surface,kind,row.id==='gems'?deskLabels.modes?.gems:''].filter(Boolean).join(' · ');
    }
    let command=row.action;
    if(row.win)command=row.action+' / '+row.win;
    if(row.kind==='prompt'||command.length>48)command=row.kind==='slash'?row.action.split(' ')[0]:'';
    return [command,row.title].filter(Boolean).join(' · ');
  }
  const deskTitles=Object.fromEntries(deskTopic?.sections.map(c=>[c.id,c.label])||[]);
  const knownChapters=new Map();
  if (window.study) for (const topic of topics) {
    if(topic.href.startsWith('topics/pencil-docs-zh.')) {
      const href=topic.href+'#home';
      knownChapters.set(study.stepKey({href}),{topic,chapter:{label:L.read},href});
    }
    for (const chapter of topic.sections) {
      const href=(chapter.href||topic.href)+'#'+chapter.id;
      knownChapters.set(study.stepKey({href}),{topic,chapter,href});
    }
  }
  function refreshShelf(){
    if(!window.study)return;
    const saved=study.saves();
    const entries=saved.map(key=>knownChapters.get(key)).filter(Boolean);
    // Keep an entry to saved actions even before the search index has loaded.
    const commands=saved.filter(key=>key.startsWith('topics/shortcuts.html#')&&!knownChapters.has(key));
    if(commands.length&&deskTopic){
      entries.push({topic:deskTopic,href:deskTopic.href+'#favorites',collection:true,
        chapter:{label:study.copy.shelf+' · '+commands.length}});
    }
    shelf.hidden=!entries.length;
    if(!entries.length){shelf.replaceChildren();return;}
    const open=shelf.querySelector('details')?.open || location.hash==='#saved';
    shelf.innerHTML=`<details${open?' open':''}><summary>${study.copy.shelf} · ${entries.length}</summary>
      <ul>${entries.map(({topic,chapter,href,collection})=>`<li><a href="${esc(href)}"><small>${esc(topic.title)}</small>${esc(chapter.label)}</a>
      ${collection?'':`<button type="button" data-remove="${esc(study.stepKey({href}))}" aria-label="${esc(study.copy.remove+' '+chapter.label)}">×</button>`}</li>`).join('')}</ul></details>`;
  }
  shelf.addEventListener('click',event=>{
    const key=event.target.closest('[data-remove]')?.dataset.remove;
    if(key){study.save(key,false);(shelf.querySelector('summary')||$('#q')).focus({preventScroll:true});}
  });
  function refreshStudy(){
    refreshShelf();
    if(currentRoute) showRoute(currentRoute.id);
  }
  refreshShelf();
  window.addEventListener('studychange',refreshStudy);
  window.addEventListener('storage',event=>{if(!event.key||event.key.startsWith('pkb-steps-')||event.key.startsWith('learning-guide-v2:')||event.key==='pkb-stars-v1')refreshStudy();});
  function refreshResume() {
    const resume = $('#resume');
    resume.hidden = true;
    let last;
    try { last = JSON.parse(store.get('pkb-last')); } catch { return; }
    if (!last || typeof last.page !== 'string' || (last.anchor && typeof last.anchor !== 'string') || store.get('pkb-resume-dismissed') === String(last.ts)) return;
    const filename = last.page.replace(/(?:\.html)?$/, '.html');
    const path = topics.flatMap(t => [t.href, ...t.sections.map(s => s.href)])
      .find(href => href && href.split('/').pop() === filename);
    if (!path) return;
    resume.hidden = false;
    const resumeUrl = new URL(path, location.href);
    const pathData=paths.find(route => route.id === last.route);
    if(pathData?.steps.some(s=>s.href===path+'#'+String(last.anchor||'').split('--')[0]))resumeUrl.searchParams.set('route', last.route);
    resumeUrl.hash = last.anchor || '';
    $('#resumeLink').href = resumeUrl.href;
    $('#resumeLabel').textContent = [last.doc, last.label].filter(Boolean).join(' › ');
    $('#resumeClose').onclick = () => {
      store.set('pkb-resume-dismissed', String(last.ts));
      resume.hidden = true;
    };
  }
  refreshResume();
  window.addEventListener('pageshow', () => { refreshResume();refreshStudy(); });
  window.addEventListener('storage', refreshResume);
  const index=[];const byHref=new Map(topics.map(t=>[t.href,t]));
  topics.forEach(t=>t.sections.forEach(s=>{if(s.href)byHref.set(s.href,{...t,href:s.href});}));
  topics.forEach(t=>{
    const keywords=t.keywords||'';
    index.push({topic:t,label:t.title,id:'',text:`${t.title} ${t.desc} ${t.tag} ${keywords}`.toLowerCase(),isTopic:true});
    for (const chapter of t.sections) {
      const aliases = [chapter.quickLabel].filter(Boolean).join(' ').toLowerCase();
      const topic = chapter.href ? {...t, href:chapter.href} : t;
      const text = [chapter.label, t.title, aliases].join(' ').toLowerCase();
      index.push({topic, label:chapter.label, id:chapter.id, text, aliases});
    }
  });
  if (typeof LEARN !== 'undefined') LEARN.forEach(t=>index.push({topic:t,label:t.title,id:'',text:`${t.title} ${t.desc} ${t.tag}`.toLowerCase(),isTopic:true}));
  // When the ranking module is unavailable, still find literal terms in the index.
  const lookup = window.LibrarySearch || {
    prepare: item=>item,
    parse: query=>({terms:[query]}),
    rank: (records,{terms:[text]})=>records.filter(item=>
      [item.label,item.text,item.raw].some(value=>value?.toLowerCase().includes(text)))
      .sort((a,b)=>Number(b.label.toLowerCase().includes(text))-Number(a.label.toLowerCase().includes(text)))
  };
  const searchIndex = index.map(lookup.prepare);
  const pageSize = 12;
  let pendingEnter = '';
  let state = 'idle', selected = 0, shown = [], limit = pageSize;
  const q=$('#q'),results=$('#results'),browse=$('#browse'),status=$('#searchStatus');
  results.removeAttribute('aria-live');
  function saveQuery(){const url=new URL(location.href);const value=q.value.trim();if(value)url.searchParams.set('q',value);else url.searchParams.delete('q');if(url.href!==location.href)history.replaceState(null,'',url);}
  function ensureContent(){
    if(state!=='idle')return;state='loading';status.textContent=L.loading;
    const script=document.createElement('script');script.src=`assets/js/search-index${suffix}.js`;
    const settle=()=>{
      if(!q.value.trim()){status.textContent='';return;}
      search();
      if(pendingEnter && pendingEnter===q.value)results.querySelector('.res.sel')?.click();
      pendingEnter='';
    };
    const markUnavailable=()=>{state='error';settle();};
    script.onload=()=>{
      if(typeof CONTENT_INDEX==='undefined'||!Array.isArray(CONTENT_INDEX)){markUnavailable();return;}
      for (const chapter of CONTENT_INDEX) {
        const topic = byHref.get(chapter.href);
        if (!topic) continue;
        if (chapter.actions && window.ShortcutSearch) {
          for (const fields of chapter.actions) {
            const row=ShortcutSearch.prepare(chapter.id,fields);
            actionRows.push(row);
            knownChapters.set('topics/shortcuts.html#'+row.id, {topic,chapter:{label:chapter.label+' · '+row.title},href:topic.href+'#'+row.id});
          }
          continue;
        }
        const segments = [[chapter.id, chapter.text], ...(chapter.parts || [])];
        for (const [target, raw, subheading] of segments) {
          if (!raw) continue;
          searchIndex.push(lookup.prepare({topic, id: chapter.id, target, raw, subheading, label: chapter.label,
            heading:subheading || ''}));
        }
      }
      state='ready';refreshShelf();settle();
    };
    script.onerror=markUnavailable;document.body.appendChild(script);
  }
  function highlight(text, terms) {
    const lower = text.toLowerCase();
    let cursor = 0;
    let result = '';
    while (cursor < text.length) {
      let next = text.length;
      let length = 0;
      for (const term of terms) {
        if (!term) continue;
        const position = lower.indexOf(term, cursor);
        if (position >= 0 && position < next) {
          next = position;
          length = term.length;
        }
      }
      result += esc(text.slice(cursor, next));
      if (length) result += '<mark>' + esc(text.slice(next, next + length)) + '</mark>';
      cursor = next + length;
    }
    return result;
  }
  function snippet(text, terms) {
    const lower = text.toLowerCase();
    const focus=terms.filter(t=>!/^(codex|claude|code|claude code)$/i.test(t));
    const positions = (focus.length?focus:terms).map(term => lower.indexOf(term)).filter(index => index >= 0);
    const first=positions.length ? Math.min(...positions) : 0;
    const start = first<70?0:first-25;
    const end = start + 115;
    return (start ? '…' : '') + highlight(text.slice(start, end), terms) + (end < text.length ? '…' : '');
  }
  function resultLink(item,i,terms){
    const {topic,label,id,target,raw,subheading}=item;
    const url=topic.href+(item.queryPart||'')+(id?'#'+(target||id):'');
    const title=subheading||label;
    const parent=subheading?label:topic.tag;
    const trail=[topic.title,parent].filter((s,j,a)=>s && !a.slice(0,j).includes(s) && s!==title).join(' · ');
    const body=raw?.startsWith(title)?raw.slice(title.length).trim():raw;
    return `<a class="res${i===selected?' sel':''}" href="${esc(url)}"${attrs(topic.href)}>`+
      `<small>${esc(trail)}${item.related?' · '+L.fuzzy:''}${external(topic.href)?' · '+L.external+' ↗':''}</small>`+
      `<h3>${highlight(title,terms)}</h3>${body?'<p>'+snippet(body,terms)+'</p>':''}</a>`;
  }
  function selectResult(){results.querySelectorAll('.res').forEach((r,i)=>r.classList.toggle('sel',i===selected));const item=results.querySelector('.res.sel');if(item){item.scrollIntoView({block:'nearest'});status.textContent=(selected+1)+' / '+shown.length+' · '+item.querySelector('h3').textContent;}}
  function search(){
    const query=q.value.trim().toLowerCase();$('#clearSearch').hidden=!q.value;
    saveQuery();
    document.body.classList.toggle('is-searching',!!query);
    if(!query){pendingEnter='';status.classList.remove('count-only');results.hidden=true;browse.hidden=false;shown=[];status.textContent='';return;}
    status.textContent=state==='loading'?L.loading:state==='error'?L.error:'';
    ensureContent();
    const parsed=lookup.parse(query,lang);
    const terms=parsed.terms;
    const matches=new Map();
    for(const item of lookup.rank(searchIndex,parsed)){
      const key=item.topic.href+'#'+item.id;
      if(!matches.has(key))matches.set(key,item);
    }
    if (deskTopic && window.ShortcutSearch) {
      const {results:actions,priority}=ShortcutSearch.home(actionRows,query);
      const normal=[...matches.entries()];
      if(priority)matches.clear();
      for(const row of actions) {
        const label=row.overview?deskTopic.title:
          [deskTitles[row.tool],deskLabels.surface?.[row.surface],deskLabels.kind?.[row.kind]].filter(Boolean).join(' · ');
        const subheading=shortcutHeading(row)||deskTopic.title;
        const description=deskLabels.takeaway?.[row.compare]||deskLabels.about?.[row.tool]||deskTopic.desc;
        const key=deskTopic.href+'#'+row.id;
        if(!matches.has(key))matches.set(key,{topic:deskTopic,id:row.id,label,subheading,
          queryPart:row.queryPart,raw:row.overview?description:row.how});
      }
      if(priority)for(const [key,row] of normal)if(!matches.has(key))matches.set(key,row);
    }
    shown=[...matches.values()].slice(0,limit);
    selected=Math.min(selected,Math.max(0,shown.length-1));
    if(state==='ready') status.textContent=`${matches.size} ${L.resultUnit}`;
    status.classList.toggle('count-only',state==='ready');
    results.hidden=false;browse.hidden=true;
    results.innerHTML=`<div class="result-heading"><h2>${L.results} <small>· ${matches.size} ${L.resultUnit}</small></h2><button class="text-button" type="button" data-clear>${L.back} ↗</button></div>`+(shown.length?shown.map((it,i)=>resultLink(it,i,terms)).join(''):`<div class="res-empty"><strong>${state==='loading'?L.loading:L.empty}</strong><p>${L.emptyHint}</p><button class="text-button" type="button" data-clear>${L.back} →</button></div>`);
    if (shown.length < matches.size) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'more-results';
      more.textContent = L.more + ' (' + shown.length + ' / ' + matches.size + ')';
      more.addEventListener('click', () => {
        const next = shown.length;
        limit += pageSize;
        search();
        results.querySelectorAll('.res')[next]?.focus();
      });
      results.append(more);
    }
  }
  function clear(){q.value='';selected=0;limit=pageSize;search();q.focus();q.scrollIntoView({block:'center',behavior:'instant'});}
  $('#clearSearch').addEventListener('click',clear);results.addEventListener('click',e=>{if(e.target.closest('[data-clear]'))clear();});
  q.addEventListener('focus',ensureContent,{once:true});q.addEventListener('input',event=>{pendingEnter='';selected=0;limit=pageSize;if(!event.isComposing)search();});
  q.addEventListener('compositionend',search);
  q.addEventListener('keydown',e=>{
    if(e.isComposing || e.keyCode===229)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();selected=Math.max(0,Math.min(shown.length-1,selected+(e.key==='ArrowDown'?1:-1)));selectResult();}
    else if(e.key==='Enter'){e.preventDefault();if(state==='loading')pendingEnter=q.value;else results.querySelectorAll('.res')[selected]?.click();}
    else if(e.key==='Escape'){clear();q.blur();}
  });
  $('#hot').insertAdjacentHTML('beforeend',L.hot.map(t=>`<button type="button">${esc(t)}</button>`).join(''));
  $('#hot').addEventListener('click',e=>{const b=e.target.closest('button');if(b){q.value=b.textContent;selected=0;limit=pageSize;search();q.focus();}});
  document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();q.focus();q.select();q.scrollIntoView({block:'center',behavior:'instant'});}});
  document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>{q.value='';search();setActiveNav(a);}));
  function restoreBrowse(){const url=new URL(location.href);q.value=url.searchParams.get('q')||'';
    let last;try{last=JSON.parse(store.get('pkb-last'));}catch{}
    showRoute(url.searchParams.get('route')||last?.route||(window.study && paths.find(r=>study.done(r).size)?.id));selected=0;const category=Number(url.searchParams.get('category'));filter(Number.isInteger(category)&&category>=0&&category<=tags.length?category:0);search();}
  window.addEventListener('popstate',restoreBrowse);
  restoreBrowse();
  window.addEventListener('pageshow', event => { if(event.persisted) restoreBrowse(); });
  const navLinks=[...document.querySelectorAll('.main-nav a')];
  function setActiveNav(active){navLinks.forEach(a=>{a.classList.toggle('active',a===active);if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
  const up=document.createElement('button');up.className='to-top';up.type='button';up.textContent='↑';up.hidden=true;up.setAttribute('aria-label',({zh:'返回顶部',en:'Back to top',ja:'ページ先頭へ',ko:'맨 위로'})[lang]||'Back to top');document.body.append(up);
  up.addEventListener('click',()=>{window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});$('#pageTitle').tabIndex=-1;$('#pageTitle').focus({preventScroll:true});});
  let scrollPending=false;
  function updatePosition(){up.hidden=window.scrollY<600;if(!browse.hidden){let active=navLinks[0];for(const a of navLinks){if(document.querySelector(a.hash)?.getBoundingClientRect().top<=160)active=a;}setActiveNav(active);}scrollPending=false;}
  window.addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(updatePosition);}},{passive:true});updatePosition();
})();
