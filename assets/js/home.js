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
  const priority = ['workshop','ai-leverage-guide','prompt-context-engineering','claude-code-guide','codex-guide','env-auth-clinic','google-ai-ecosystem'];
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
    <div class="topic-head"><span class="topic-icon" aria-hidden="true">${icon(t)}</span><span class="topic-tag">${esc(t.tag)}</span><a href="${esc(t.href)}" aria-label="${esc(t.title)}">↗</a></div>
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
  const routes = $('#paths');
  const routeButtons = document.createElement('div');
  routeButtons.className = 'route-choices';
  routeButtons.setAttribute('role', 'group');
  routeButtons.setAttribute('aria-label', L.paths);
  const routePlan = document.createElement('div');
  routePlan.className = 'route-plan';
  routePlan.id = 'selectedRoute';
  routes.append(routeButtons, routePlan);
  function showRoute(id) {
    const route = PATHS.find(item => item.id === id) || PATHS[0];
    for (const button of routeButtons.children) {
      button.setAttribute('aria-pressed',String(button.dataset.route === route.id));
    }
    const steps = route.steps.map((step, i) => {
      const url = new URL(step.href, location.href);
      url.searchParams.set('route', route.id);
      return `<li><a href="${esc(url.href)}"><span class="step-number">${i+1}</span>
        <span><strong>${esc(step.label)}</strong><small>${esc(step.note)}</small></span>
        <span aria-hidden="true">→</span></a></li>`;
    });
    routePlan.innerHTML = `<p>${esc(route.desc)}</p><ol>${steps.join('')}</ol>`;
  }
  for (const route of PATHS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = route.title;
    button.dataset.route = route.id;
    button.setAttribute('aria-controls', routePlan.id);
    button.addEventListener('click', () => {
      const url = new URL(location.href);
      url.searchParams.set('route',route.id);
      history.replaceState(null,'',url);
      showRoute(route.id);
    });
    routeButtons.append(button);
  }
  showRoute(new URL(location.href).searchParams.get('route'));
  $('#learnGrid').innerHTML=LEARN.map(l=>`<article class="learn"><span class="learn-tag">${esc(l.tag)}</span><h3><a href="${esc(l.href)}"${attrs(l.href)}>${esc(l.title)} ↗</a></h3><p>${esc(l.desc)}</p><div class="quick">${(l.links||[]).map(k=>`<a href="${esc(k.href)}"${attrs(k.href)}>${esc(k.label)}</a>`).join('')}</div></article>`).join('');
  function refreshResume() {
    const resume = $('#resume');
    resume.hidden = true;
    let last;
    try { last = JSON.parse(store.get('pkb-last')); } catch { return; }
    if (!last || typeof last.page !== 'string' || store.get('pkb-resume-dismissed') === String(last.ts)) return;
    const filename = last.page.replace(/(?:\.html)?$/, '.html');
    const path = topics.flatMap(t => [t.href, ...t.sections.map(s => s.href)])
      .find(href => href && href.split('/').pop() === filename);
    if (!path) return;
    resume.hidden = false;
    const resumeUrl = new URL(path, location.href);
    if (PATHS.some(route => route.id === last.route)) resumeUrl.searchParams.set('route', last.route);
    resumeUrl.hash = last.anchor || '';
    $('#resumeLink').href = resumeUrl.href;
    $('#resumeLabel').textContent = [last.doc, last.label].filter(Boolean).join(' › ');
    $('#resumeClose').onclick = () => {
      store.set('pkb-resume-dismissed', String(last.ts));
      resume.hidden = true;
    };
  }
  refreshResume();
  window.addEventListener('pageshow', refreshResume);
  window.addEventListener('storage', refreshResume);
  const intents = lang === 'zh' ? {
    'ai-leverage-guide#map': '会议纪要 会议记录 整理会议纪要 会议总结 行动清单',
    'ai-leverage-guide#writing': '写周报 周报模板 通知公告 会议通知',
    'prompt-context-engineering#templates': '提示词模板 prompt模板 怎么提问',
    'workshop#clean': '清洗表格 数据清洗 Excel去重 数据去重',
    'workshop#metrics': '数据分析 Excel公式 到场率 平均数 加权平均',
    'workshop#feedback': '用户反馈 评论归类 用户访谈',
    'workshop#slides': '做一份报告 做报告 汇报材料 幻灯片 演示文稿 做PPT',
    'workshop#charts': '数据可视化 画图表 制图 柱状图',
    'workshop#email': '写邮件 询价 邮件模板',
    'workshop#study': '错题本 自测 复习备考',
    'workshop#decision': '决策报告 方案对比 比价',
    'workshop#sources': '事实核查 幻觉 查资料 调研报告',
    'codex-guide#first-task': '做网页 生成网页 写网站',
    'claude-code-guide#first-task': '做网页 生成网页 写网站',
    'env-auth-clinic#overview': '登录报错 登录失败 无法登录',
    'codex-guide#account-switch': '换号 切换账号 切换账户',
    'claude-code-guide#account-switch': '换号 切换账号 切换账户'
  } : {};
  const index=[];const byHref=new Map(topics.map(t=>[t.href,t]));
  topics.forEach(t=>t.sections.forEach(s=>{if(s.href)byHref.set(s.href,{...t,href:s.href});}));
  topics.forEach(t=>{
    const keywords=t.keywords||'';
    index.push({topic:t,label:t.title,id:'',text:`${t.title} ${t.desc} ${t.tag} ${keywords}`.toLowerCase(),isTopic:true});
    for (const chapter of t.sections) {
      const aliases = [chapter.quickLabel, intents[t.href.slice(7,-5)+'#'+chapter.id]].filter(Boolean).join(' ').toLowerCase();
      const topic = chapter.href ? {...t, href:chapter.href} : t;
      const text = [chapter.label, t.title, aliases].join(' ').toLowerCase();
      index.push({topic, label:chapter.label, id:chapter.id, text, aliases});
    }
  });
  LEARN.forEach(t=>index.push({topic:t,label:t.title,id:'',text:`${t.title} ${t.desc} ${t.tag}`.toLowerCase(),isTopic:true}));
  const pageSize = 20;
  let state = 'idle', selected = 0, shown = [], limit = pageSize;
  const q=$('#q'),results=$('#results'),browse=$('#browse'),status=$('#searchStatus');
  results.removeAttribute('aria-live');
  function saveQuery(){const url=new URL(location.href);const value=q.value.trim();if(value)url.searchParams.set('q',value);else url.searchParams.delete('q');if(url.href!==location.href)history.replaceState(null,'',url);}
  function ensureContent(){
    if(state!=='idle')return;state='loading';status.textContent=L.loading;
    const script=document.createElement('script');script.src=`assets/js/search-index${suffix}.js`;
    const markUnavailable=()=>{state='error';if(q.value.trim())search();};
    script.onload=()=>{
      if(typeof CONTENT_INDEX==='undefined'||!Array.isArray(CONTENT_INDEX)){markUnavailable();return;}
      for (const chapter of CONTENT_INDEX) {
        const topic = byHref.get(chapter.href);
        if (!topic) continue;
        const segments = [[chapter.id, chapter.text], ...(chapter.parts || [])];
        for (const [target, raw] of segments) {
          if (!raw) continue;
          index.push({topic, id: chapter.id, target, raw, label: chapter.label,
            text: [topic.title, chapter.label, raw].join(' ').toLowerCase()});
        }
      }
      state='ready';status.textContent='';if(q.value.trim())search();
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
    const positions = terms.map(term => lower.indexOf(term)).filter(index => index >= 0);
    const start = Math.max(0, (positions.length ? Math.min(...positions) : 0) - 35);
    const end = start + 150;
    return (start ? '…' : '') + highlight(text.slice(start, end), terms) + (end < text.length ? '…' : '');
  }
  function fuzzy(text,query){let at=-1,first=-1;for(const ch of query){at=text.indexOf(ch,at+1);if(at<0)return false;if(first<0)first=at;}return at-first<Math.max(12,query.length*5);}
  function selectResult(){results.querySelectorAll('.res').forEach((r,i)=>r.classList.toggle('sel',i===selected));const item=results.querySelector('.res.sel');if(item)item.scrollIntoView({block:'nearest'});}
  function search(){
    const query=q.value.trim().toLowerCase();$('#clearSearch').hidden=!q.value;
    saveQuery();
    document.body.classList.toggle('is-searching',!!query);
    if(!query){status.classList.remove('count-only');results.hidden=true;browse.hidden=false;shown=[];status.textContent='';return;}
    status.textContent=state==='loading'?L.loading:state==='error'?L.error:'';
    ensureContent();
    const normalized = lang === 'zh'
      ? query.replace(/^(?:请问|请帮我|帮我|我想|我要|如何|怎样|怎么|请)+/u,'').replace(/[？?]+$/u,'').trim() || query
      : query;
    // Search by intent as well as literal words. Chinese questions often contain
    // filler words (怎么、在哪、为什么) while the page uses the task name
    // (配置、平均数、恢复). Keep technical tokens exact and expand only a
    // small, visible vocabulary so results stay local and predictable.
    const stopwords = new Set(['如何','怎么','怎样','在哪','哪里','为什么','能不能','可以吗','请问','帮我','我想','我要','一个','一下','怎么让','如何把','怎样写','怎么写','怎么用','的','了','吗','呢','啊','用','做','弄']);
    const aliases = [
      [['百分比','平均','比例','到场率','加权'],['workshop','metrics','charts','平均数','百分比','到场率','报名']],
      [['命令找不到','安装','版本','codex'],['codex','setup','config','troubleshooting']],
      [['deepseek','kimi','openrouter','国内模型'],['third-party-models','模型','供应商','API']],
      [['配置文件','配置不生效','配置'],['config','configuration','config-examples','settings','project-rules']],
      [['ppt','演示','汇报','幻灯片'],['slides','报告','workshop','演示稿','汇报','幻灯片']],
      [['误删','删除','恢复'],['recovery','恢复','reset','backup']],
      [['python','网页','浏览器'],['browser','html','web','computer-use']],
      [['海报','图片','图像','文字错'],['image','text-rendering','gpt-image']],
      [['figma','pencil','设计转代码'],['design','pencil','design-to-code','ai-ui-design']],
      [['复习','学习计划','错题'],['study','学习','自测']],
      [['prompt','提示词','提问'],['prompt','templates','context']],
      [['docker','容器','端口'],['docker','lifecycle','ops']],
      [['瞎编','幻觉','核对','引用'],['sources','fact','research','引用']],
      [['claude.md','agents.md','项目规则'],['project-rules','rules','memory']],
      [['继续上次','记忆','上下文'],['memory','context','resume']],
      [['excel','表格','重复','去重'],['clean','workshop','表格']],
      [['方案','比较','决策','报价'],['decision','比较','方案']],
      [['anr','安卓','崩溃'],['android','anr','crash']],
      [['移动端','验收','发布'],['verify','production','ship','发布']],
      [['dots','your dot'],['dots','your dot','codex','持久','长任务']],
      [['零基础','入门','开始学','新手'],['ai-leverage-guide','learning-path','first-task','入门']]
    ];
    const rawTerms = normalized.split(/\s+/).filter(t=>t && !stopwords.has(t));
    const groups = rawTerms.map(t=>[t]);
    const lowerQuery = normalized.toLowerCase();
    for (const [needles, termsForMatch] of aliases) {
      if (needles.some(n=>lowerQuery.includes(n))) groups.push(termsForMatch);
    }
    if (!groups.length) groups.push([normalized]);
    const terms = rawTerms.length ? rawTerms : [normalized];
    const matches = new Map();
    for(const item of index){
      const itemText = item.text;
      const matchedGroups = groups.filter(group=>group.some(t=>itemText.includes(t.toLowerCase())));
      if(!matchedGroups.length || (rawTerms.length > 1 && matchedGroups.length < Math.min(2, groups.length))) continue;
      const key=item.topic.href+'#'+item.id;
      const label = item.label.toLowerCase();
      const content = item.raw?.toLowerCase() || '';
      const headingBoost = item.aliases?.split(' ').includes(normalized) ? 210 :
        item.isTopic && label.includes(normalized) ? 150 : 0;
      const topicTitle = item.topic.title.toLowerCase();
      let score = matchedGroups.reduce((total, group) => total + Math.max(...group.map(term =>
        (label.includes(term) ? 100 : topicTitle.includes(term) ? 95 : 0) + (content.includes(term) ? 15 : 0) +
        (content.startsWith(term) ? 20 : 0))), headingBoost);
      // A few high-intent questions have a clearly preferred chapter. This is
      // a ranking nudge only, never a hard-coded result, so other useful hits stay visible.
      const keyText = (item.topic.href + '#' + item.id).toLowerCase();
      if (/换账号|切换账号|切换账户/.test(lowerQuery)) {
        if (keyText.includes('claude-code-guide.html#account-switch') || keyText.includes('codex-guide.html#account-switch')) score += 500;
      }
      if (/百分比|平均|到场率/.test(lowerQuery) && keyText.includes('workshop.html#metrics')) score += 450;
      if (/ppt|演示|汇报|幻灯片/.test(lowerQuery) && keyText.includes('workshop.html#slides')) score += 450;
      if (/误删|恢复|删除.*书/.test(lowerQuery) && keyText.includes('recovery')) score += 450;
      if (/海报|画张|图片|文字错/.test(lowerQuery) && keyText.includes('gpt-image-guide.html')) score += 450;
      if (/python.*网页|网页.*python|浏览器/.test(lowerQuery) && keyText.includes('ai-browser-computer-use.html')) score += 450;
      if (/dots|your dot/.test(lowerQuery) && keyText.includes('codex-guide.html#dots')) score += 500;
      if (/提示词|prompt/.test(lowerQuery) && keyText.includes('prompt-context-engineering.html#templates')) score += 450;
      if (/继续上次|上次.*对话/.test(lowerQuery) && (keyText.includes('memory') || keyText.includes('context'))) score += 250;
      if(!matches.has(key)||matches.get(key).score<score)matches.set(key,{...item,score});
    }
    if(matches.size<8&&query.replace(/\s/g,'').length>=2){
      for(const item of index){const key=item.topic.href+'#'+item.id;if(matches.has(key)||item.raw)continue;
        if(fuzzy(item.label.toLowerCase(),query.replace(/\s/g,'')))matches.set(key,{...item,score:-1,related:true});
      }
    }
    shown=[...matches.values()].sort((a,b)=>b.score-a.score).slice(0,limit);selected=Math.min(selected,Math.max(0,shown.length-1));
    if(state==='ready') status.textContent=`${matches.size} ${L.resultUnit}`;
    status.classList.toggle('count-only',state==='ready');
    results.hidden=false;browse.hidden=true;
    results.innerHTML=`<div class="result-heading"><h2>${L.results} <small>· ${matches.size} ${L.resultUnit}</small></h2><button class="text-button" type="button" data-clear>${L.back} ↗</button></div>`+(shown.length?shown.map((it,i)=>`<a class="res${i===selected?' sel':''}" href="${esc(it.topic.href)}${it.id?'#'+esc(it.target || it.id):''}"${attrs(it.topic.href)}><small>${esc(it.topic.tag)} · ${esc(it.topic.title)}${it.related?' · '+L.fuzzy:''}${external(it.topic.href)?' · '+L.external+' ↗':''}</small><h3>${highlight(it.label,terms)}</h3>${it.raw?'<p>'+snippet(it.raw,terms)+'</p>':''}</a>`).join(''):`<div class="res-empty"><strong>${state==='loading'?L.loading:L.empty}</strong><p>${L.emptyHint}</p><button class="text-button" type="button" data-clear>${L.back} →</button></div>`);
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
  function clear(){q.value='';selected=0;limit=pageSize;search();q.focus();}
  $('#clearSearch').addEventListener('click',clear);results.addEventListener('click',e=>{if(e.target.closest('[data-clear]'))clear();});
  q.addEventListener('focus',ensureContent,{once:true});q.addEventListener('input',()=>{selected=0;limit=pageSize;search();});
  q.addEventListener('keydown',e=>{
    if(e.isComposing || e.keyCode===229)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();selected=Math.max(0,Math.min(shown.length-1,selected+(e.key==='ArrowDown'?1:-1)));selectResult();}
    else if(e.key==='Enter'){e.preventDefault();results.querySelectorAll('.res')[selected]?.click();}
    else if(e.key==='Escape'){clear();q.blur();}
  });
  $('#hot').insertAdjacentHTML('beforeend',[...L.hot,'MCP'].map(t=>`<button type="button">${esc(t)}</button>`).join(''));
  $('#hot').addEventListener('click',e=>{const b=e.target.closest('button');if(b){q.value=b.textContent;selected=0;limit=pageSize;search();q.focus();}});
  document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();q.focus();q.select();}});
  document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>{q.value='';search();setActiveNav(a);}));
  function restoreBrowse(){const url=new URL(location.href);q.value=url.searchParams.get('q')||'';showRoute(url.searchParams.get('route'));selected=0;const category=Number(url.searchParams.get('category'));filter(Number.isInteger(category)&&category>=0&&category<=tags.length?category:0);search();}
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
