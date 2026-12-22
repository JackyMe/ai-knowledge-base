/* Enhance real, linkable HTML. Without scripts the complete reference, exercises,
   sources, both sets of shortcuts and table of contents remain readable. */
(() => {
  'use strict';
  if (!window.ShortcutSearch) return;
  const $ = (selector, root=document) => root.querySelector(selector);
  const all = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const words = JSON.parse($('#desk-strings').textContent);
  const q = $('#q');
  const narrow=window.matchMedia('(max-width: 840px)');
  function sizeSearch(){q.placeholder=narrow.matches?words.shortPlaceholder:words.placeholder;}
  narrow.addEventListener?.('change',sizeSearch);
  sizeSearch();
  const study = window.study;
  const store = {
    get(k){try{return localStorage.getItem(k)}catch{return null}},
    put(k,v){try{localStorage.setItem(k,v)}catch{}}
  };
  const prefix = 'topics/shortcuts.html#';
  const groups = new Map();
  const rows = new Map();
  const expiry = new Date().toISOString().slice(0,10);
  const typeSelects = ['goal','kind','surface'];
  const modeLinks = all('[data-mode]');
  const backToTop = $('#top');
  const matchChoice = (opts,key,fallback='') => Object.hasOwn(opts,key)?key:fallback;
  const knownTool = value => groups.has(value) ? value : '';
  const setPressed = (btn,active) => btn.setAttribute('aria-pressed', String(active));
  const put = (el, text) => { if(el.textContent!==text) el.textContent=text; };
  const setCurrent = (el,on) => {
    if(on) el.setAttribute('aria-current','page');
    else el.removeAttribute('aria-current');
  };
  const countLabel = n => words.count.replace('{n}', n);
  const defaultKeys = /Mac|iPhone|iPad/.test(navigator.platform) ? 'mac' : /Win/.test(navigator.platform)?'win':'both';
  const platform = $('#platform');
  platform.value = ['win','mac','both'].includes(store.get('pkb-keyboard'))?store.get('pkb-keyboard'):defaultKeys;
  function updateKeys(){
    document.body.dataset.platform=platform.value;
    for(const r of rows.values()){
      if(!r.win||r.el.hidden)continue;
      const el=$('.action', r.el);
      el.setAttribute('aria-label',platform.value==='both'||r.el.classList.contains('cross-key')?'macOS '+r.action+', Windows '+r.win:
        platform.value==='win'?'Windows '+r.win:'macOS '+r.action);
    }
  }
  for(const section of all('#all>section')){
    const tool=section.id;
    const items=[];
    for(const el of all('.entry',section)){
      const {type,flags,surface,tags,goal,origin,expires}=el.dataset;
      const closed=$('.action',el);
      const mac=$('.mac',closed);
      const win=$('.win',closed)?.textContent || '';
      const action=$('.body>.sample code',el)?.textContent || mac?.textContent || closed.textContent;
      const title=$('summary strong',el).textContent;
      const how=$('.how',el).textContent;
      const record=ShortcutSearch.prepare(tool,[el.id,action,title,how,tags,type,surface,flags,win]);
      const expired=Boolean(expires && expiry>expires);
      if(expired){
        put($('.limited',el),words.expired);
        el.classList.add('expired');
        for(const btn of all('[data-copy="action"],[data-copy="snippet"]',el))btn.remove();
      }
      const r={...record,el,details:$('details',el),summary:$('summary',el),goal,origin,
        expired,star:$('.star',el),effect:$('.comparison',el),index:items.length};
      items.push(r);
      rows.set(el.id,r);
    }
    groups.set(tool,{tool,section,items,container:$('.entries',section),title:$('h2',section).textContent,
      nav:$('.sidebar a[href="#'+tool+'"]'),more:$('.more-tool',section),guide:$('.open-guide',section),about:$('.about',section)});
  }
  updateKeys();
  let visible=[];
  let selected='';
  let state;
  let timer;
  let saved=new Set();
  let lastRoute;
  // Native toggle events fire asynchronously, including for changes made by render().
  const scripted=new WeakMap();
  function disclose(row,open){
    if(row.details.open===open)return;
    scripted.set(row.details,open);
    row.details.open=open;
  }
  function notice(message){
    clearTimeout(timer);
    const box=$('#notice');
    put(box,message);
    timer=setTimeout(()=>put(box,''),2400);
  }
  function syncStars(){
    if(study)saved=new Set(study.saves().filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)).filter(k=>rows.has(k)));
    put($('#starCount'),String(saved.size));
    for(const r of rows.values()){
      const active=saved.has(r.id);
      if(active===r.active)continue;
      r.active=active;
      setPressed(r.star,active);
      r.star.title=(active?words.unsave:words.save)+' · '+r.title;
      r.star.setAttribute('aria-label',r.star.title);
    }
  }
  syncStars();
  function urlState(){
    const url=new URL(location.href), params=url.searchParams;
    const hash=url.hash.slice(1);
    const target=rows.get(hash);
    const tool=knownTool(hash)||knownTool(params.get('tool'))||(params.has('view')?'':target?.tool)||'';
    const query=(params.get('q')||'').slice(0,160);
    let mode=matchChoice(words.modes,hash,'');
    if(!mode)mode=matchChoice(words.modes,params.get('view'),tool||query?'all':'daily');
    const result={mode,tool,q:query,compare:matchChoice(words.compare,params.get('task'),'undo'),
      gems:matchChoice(words.gems,params.get('type'),'play'),focus:target?.id||''};
    for(const key of typeSelects)result[key]=matchChoice(words[key],params.get(key));
    if(mode==='lab'&&!['claude-code','codex','antigravity'].includes(tool))result.tool='codex';
    if(['daily','compare'].includes(mode))result.tool='';
    if(result.mode==='gems'&&tool&&!params.has('type')&&!groups.get(tool).items.some(r=>r.flags.includes('p')))result.gems='tips';
    return result;
  }
  function address(push=false){
    const url=new URL(location.href);
    const p=new URLSearchParams();
    if(state.q)p.set('q',state.q);
    for(const k of typeSelects)if(state[k])p.set(k,state[k]);
    if(state.mode==='compare')p.set('task',state.compare);
    if(state.mode==='gems')p.set('type',state.gems);
    if(state.tool&&(state.mode!=='all'||state.focus))p.set('tool',state.tool);
    if(state.focus)p.set('view',state.mode);
    url.search=p.toString();
    url.hash=state.focus||(state.mode==='all'&&state.tool?state.tool:state.mode);
    if(location.href===url.href)return;
    try{
      history[push?'pushState':'replaceState'](null,'',url);
      lastRoute=location.href;
    }catch{ /* Standalone file readers may disallow query changes. */ }
  }
  function clearFilters(){
    for(const key of typeSelects)state[key]='';
    state.focus=state.q='';
  }
  function reset(mode='all',tool=''){
    clearFilters();
    state.mode=mode;
    state.tool=tool;
  }
  function inMode(row){
    if(state.tool&&row.tool!==state.tool)return false;
    if(state.mode==='lab')return false;
    if(state.mode==='daily')return row.flags.includes('s');
    if(state.mode==='gems'){
      if(state.gems==='play')return row.flags.includes('p');
      if(state.gems==='field')return row.origin!=='official';
      return row.flags.includes('g')&&!row.flags.includes('p');
    }
    if(state.mode==='compare')return Object.hasOwn(words.comparison[state.compare],row.id);
    if(state.mode==='favorites'&&!saved.has(row.id))return false;
    return (!state.surface||row.surface===state.surface||row.surface==='all')&&
      (!state.kind||row.kind===state.kind)&&(!state.goal||row.goal===state.goal);
  }
  function rank(row,query){
    if(!inMode(row))return -1;
    if(!query.full)return 0;
    return ShortcutSearch.score(row,query);
  }
  function onChoice(buttons,active){
    for(const b of buttons)setPressed(b,b.dataset[active]===state[active]);
  }
  function updateExpand(){
    const expanded=visible.length>0&&visible.every(row=>row.details.open);
    const button=$('#toggleList');
    button.hidden=!visible.length;
    put(button,expanded?words.fold:words.expand);
    setPressed(button,expanded);
  }
  $('#toggleList').addEventListener('click',()=>{
    const open=!visible.every(row=>row.details.open);
    for(const r of visible)disclose(r,open);
    state.focus='';
    updateExpand();address();
  });
  function setSelected(row){
    if(selected)rows.get(selected)?.el.classList.remove('point');
    selected=row?.id||'';
    if(row)row.el.classList.add('point');
  }
  function top(){
    window.scrollTo({top:0,behavior:'instant'});
  }
  function render(){
    const {mode,tool,focus}=state;
    const cmp=mode==='compare', lab=mode==='lab', gems=mode==='gems';
    const fav=mode==='favorites', daily=mode==='daily';
    const custom=typeSelects.some(k=>state[k]);
    const lookup=ShortcutSearch.parse(state.q);
    const hasQuery=Boolean(lookup.full);
    const focused=rows.get(focus);
    document.body.dataset.view=mode;
    if(q.value!==state.q)q.value=state.q;
    $('#clearSearch').hidden=!state.q;
    $('#compareChoice').value=state.compare;
    $('#compareChoice').hidden=!cmp;
    $('#tool').value=tool;
    $('#tool').hidden=cmp||lab;
    for(const id of typeSelects){
      const el=$('#'+id);
      el.value=state[id];
      el.hidden=cmp||lab||gems;
    }
    for(const name of ['compare','lab','gems','favorites'])$('#'+name).hidden=name!==mode;
    $('#results').hidden=lab;
    $('.controls').hidden=lab;
    $('#reset').hidden=!custom&&!hasQuery;
    setCurrent($('.all-tools'),!tool&&mode==='all');
    for(const a of modeLinks)setCurrent(a,a.dataset.mode===mode);
    onChoice(all('[data-compare]'),'compare');
    onChoice(all('[data-gems]'),'gems');
    for(const el of all('[data-lab]'))setPressed(el,tool===el.dataset.lab);
    for(const ref of all('[data-lab-ref]'))ref.hidden=ref.dataset.labRef!==tool;
    for(const group of groups.values())setCurrent(group.nav,group.tool===tool&&!lab);
    if(lab)return;
    $('.starter').hidden=!(daily||mode==='all'&&!hasQuery&&!custom);
    if(cmp)put($('#compareMessage'),words.takeaway[state.compare]||words.compareHint);
    const groupScores=[];
    const effects=words.comparison[state.compare];
    const sequence=Object.keys(effects);
    for(const g of groups.values()){
      const hits=[];
      for(const r of g.items){
        const pts=rank(r,lookup);
        const match=pts>=0;
        if(r.el.hidden===match)r.el.hidden=!match;
        if(r.details.open && (!match||focus&&r!==focused))disclose(r,false);
        if(!match)continue;
        const crossKey=r.win&&(cmp&&state.compare.startsWith('ctrl')||lookup.exactKey);
        if(r.win)r.el.classList.toggle('cross-key',Boolean(crossKey));
        if(cmp){
          put(r.effect,words.effect[effects[r.id]]||'');
          r.effect.dataset.scope=effects[r.id];
        }else{
          const label=words.comparison.undo[r.id]||words.comparison.ctrlk[r.id]||words.comparison.ctrlo[r.id]||
            (r.id==='grok-build-desktop-accept'?'warn':'');
          const sensitive=label&&['both','choose','files','warn'].includes(label);
          put(r.effect,sensitive?words.effect[label]:'');
          r.effect.dataset.scope=sensitive?label:'';
        }
        r.el.classList.toggle('has-effect',Boolean(r.effect.textContent));
        hits.push({row:r,score:pts});
      }
      if(g.section.hidden===Boolean(hits.length))g.section.hidden=!hits.length;
      if(!hits.length)continue;
      g.more.hidden=!(daily||cmp||gems||fav||hasQuery||custom||focus);
      if(g.guide)g.guide.hidden=!g.more.hidden;
      g.about.hidden=!(tool===g.tool&&!custom&&!gems&&!hasQuery&&!fav);
      if(lookup.full)hits.sort((a,b)=>b.score-a.score);
      else if(cmp)hits.sort((a,b)=>sequence.indexOf(a.row.id)-sequence.indexOf(b.row.id));
      else if(gems&&state.gems==='play')hits.sort((a,b)=>Number(a.row.expired)-Number(b.row.expired)||
        words.play.indexOf(a.row.id)-words.play.indexOf(b.row.id));
      // Move only when the visible order really changed. DOM order, keyboard order
      // and the visual reading order should be identical.
      const enumerated=hits.map(v=>v.row);
      if(g.first!==enumerated[0]){
        g.first?.el.classList.remove('initial');
        g.first=enumerated[0];g.first.el.classList.add('initial');
      }
      if(g.last!==enumerated.at(-1)){
        g.last?.el.classList.remove('final');
        g.last=enumerated.at(-1);g.last.el.classList.add('final');
      }
      if(enumerated.some((r,i)=>i&&!(enumerated[i-1].el.compareDocumentPosition(r.el)&4))){
        g.container.append(...enumerated.map(r=>r.el));
      }
      groupScores.push({g,items:enumerated,score:hits[0].score});
    }
    if(lookup.full)groupScores.sort((a,b)=>b.score-a.score);
    if(groupScores.some(({g},i)=>i&&!(groupScores[i-1].g.section.compareDocumentPosition(g.section)&4))){
      $('#all').append(...groupScores.map(({g})=>g.section));
    }
    visible=groupScores.flatMap(item=>item.items);
    setSelected(null);
    if(focused&&visible.includes(focused))disclose(focused,true);
    const count=visible.length;
    const label=daily?words.hintDaily:cmp?words.compare[state.compare]:gems?words.gems[state.gems]:fav?words.modes.favorites:
      tool?groups.get(tool).title:words.anyTool;
    put($('#resultCount'),label+' · '+countLabel(count));
    $('.choices [data-gems="random"]').disabled=!visible.some(r=>!r.expired);
    const expand=$('#expandAll');
    const total=tool?groups.get(tool).items.length:rows.size;
    expand.hidden=mode==='all'&&!custom&&!hasQuery;
    expand.href=tool?'#'+tool:'#all';
    put(expand,words.allcount.replace('{n}',total)+' →');
    $('#download').hidden=!saved.size;
    const empty=$('#empty');
    empty.hidden=count>0;
    if(!count){
      const never=fav&&!saved.size;
      put($('strong',empty),never?words.emptyFav:words.empty);
      put($('p',empty),never?words.favHint:words.emptyHint);
      put($('#again'),never?words.browse:(tool&&hasQuery?words.moreTools:words.reset));
    }
    updateExpand();
    updateKeys();
  }
  function toRow(row){
    row.summary.focus({preventScroll:true});
    row.el.scrollIntoView({block:'start',behavior:'instant'});
  }
  function closeOthers(keep){
    for(const row of rows.values())if(row!==keep&&row.details.open)disclose(row,false);
  }
  function route(force=false){
    if(!force&&lastRoute===location.href)return;
    if(!force&&location.hash==='#main'){lastRoute=location.href;return;}
    lastRoute=location.href;
    state=urlState();
    if(state.focus)$('.starter').open=false;
    const row=rows.get(state.focus);
    if(row&&rank(row,ShortcutSearch.parse(state.q))<0){
      reset('all',row.tool);
      state.focus=row.id;
    }
    closeOthers(row);
    render();
    requestAnimationFrame(()=>{
      if(lastRoute!==location.href)return;
      if(row&&state.focus===row.id)toRow(row);
      else if(!state.focus)top();
    });
  }
  function change(push=true,scroll=true){
    state.focus='';
    closeOthers();
    render();
    address(push);
    if(scroll)top();
  }
  function setMode(mode){
    let tool=state.tool;
    if(['compare','daily','favorites'].includes(mode)||state.mode==='lab'&&mode==='all')tool='';
    if(mode==='lab'&&!['codex','claude-code','antigravity'].includes(tool))tool='codex';
    reset(mode,tool);
    if(mode==='gems')state.gems=tool&&!groups.get(tool).items.some(r=>r.flags.includes('p'))?'tips':'play';
    change();
  }
  function byTool(tool,keep=false){
    if(keep&&state.mode==='gems'){
      state.tool=tool;
      if(tool&&state.gems==='play'&&!groups.get(tool).items.some(r=>r.flags.includes('p')))state.gems='tips';
    }else if(keep&&state.mode==='favorites')state.tool=tool;
    else reset('all',tool);
    change();
  }
  function search(){
    const parsed=ShortcutSearch.parse(q.value);
    if(!['all','favorites'].includes(state.mode))reset('all',state.mode==='lab'?'':state.tool);
    if(parsed.list&&/快捷键|shortcuts?|단축키|ショートカット/i.test(parsed.rest)&&state.kind&&state.kind!=='key')state.kind='';
    if(parsed.tool&&state.tool!==parsed.tool)state.tool='';
    if(parsed.surface&&state.surface!==parsed.surface)state.surface='';
    state.q=q.value;
    change(false,false);
    if(window.scrollY>120)top();
  }
  q.addEventListener('input',evt=>{if(!evt.isComposing)search();});
  q.addEventListener('compositionend',search);
  q.addEventListener('keydown',evt=>{
    if(evt.isComposing||evt.keyCode===229)return;
    if(evt.key==='Escape'){
      evt.preventDefault();q.value='';search();q.focus();
    }else if(evt.key==='ArrowDown'||evt.key==='ArrowUp'){
      evt.preventDefault();
      const current=visible.findIndex(r=>r.id===selected);
      const pos=current<0?(evt.key==='ArrowUp'?visible.length-1:0):
        Math.max(0,Math.min(visible.length-1,current+(evt.key==='ArrowUp'?-1:1)));
      setSelected(visible[pos]);
      if(visible[pos])visible[pos].summary.scrollIntoView({block:'nearest'});
    }else if(evt.key==='Enter'){
      evt.preventDefault();
      const row=rows.get(selected)||visible[0];
      if(row){disclose(row,true);updateExpand();state.focus=row.id;address(true);toRow(row);}
    }
  });
  $('#clearSearch').addEventListener('click',()=>{q.value='';search();q.focus();});
  document.addEventListener('keydown',evt=>{
    if(evt.defaultPrevented||evt.isComposing||evt.target.closest('input,textarea,select,[contenteditable="true"],dialog'))return;
    if((evt.key==='/'&&!evt.ctrlKey&&!evt.metaKey&&!evt.altKey)||((evt.metaKey||evt.ctrlKey)&&evt.key.toLowerCase()==='k')){
      evt.preventDefault();top();q.focus();q.select();
    }else if(evt.key==='Escape'){
      const current=evt.target.closest('details[open]');
      if(current){current.open=false;$('summary',current).focus();}
    }
  });
  for(const key of typeSelects)$('#'+key).addEventListener('change',e=>{
    if(state.mode==='daily')state.mode='all';
    state[key]=e.target.value;
    change(true,false);
  });
  $('#compareChoice').addEventListener('change',e=>{
    state.compare=e.target.value;
    change();
  });
  $('#tool').addEventListener('change',e=>{
    const tool=e.target.value;
    if(state.mode==='gems'){byTool(tool,true);return;}
    if(state.mode==='daily')state.mode='all';
    if(ShortcutSearch.parse(state.q).tool)state.q='';
    state.tool=tool;
    change();
  });
  platform.addEventListener('change',()=>{
    store.put('pkb-keyboard',platform.value);updateKeys();
  });
  $('#reset').addEventListener('click',()=>{clearFilters();change();});
  $('#again').addEventListener('click',()=>{
    if(state.mode==='favorites'&&!saved.size)reset('daily');
    else if(state.tool&&state.q){state.tool='';state.mode='all';}
    else reset('all');
    change();
    q.focus({preventScroll:true});
  });
  function publicLink(id){
    const u=new URL(location.href);
    u.hash=id; u.search='';
    if(u.protocol==='file:'){
      return 'https://jackyme.github.io/ai-knowledge-base/topics/'+u.pathname.split('/').pop()+u.hash;
    }
    return u.href;
  }
  async function copy(btn,row){
    const kind=btn.dataset.copy;
    let text=kind==='action'?row.action:kind==='link'?publicLink(row.id):$('code',btn.parentElement).textContent;
    try{
      await navigator.clipboard.writeText(text);
      notice(kind==='link'?words.copiedLink:words.copied);
      btn.classList.add('ok');
      setTimeout(()=>btn.classList.remove('ok'),1400);
    }catch{
      const dialog=$('#manual'),area=$('#manualText');
      area.value=text;
      dialog.showModal();area.focus();area.select();
    }
  }
  function showSaved(){
    syncStars();
    if(state.mode==='favorites')render();
  }
  function star(row){
    const on=!saved.has(row.id);
    const wasVisible=visible.indexOf(row);
    if(study)study.save(prefix+row.id,on);
    else if(on)saved.add(row.id);
    else saved.delete(row.id);
    syncStars();
    notice(!study||!study.available?(study?.copy.unavailable||words.saved):(on?study.copy.saved:study.copy.remove)+' · '+row.title);
    if(state.mode==='favorites'&&!on){
      state.focus='';render();address();
      (visible[Math.min(wasVisible,visible.length-1)]?.star||$('#again')).focus({preventScroll:true});
    }
  }
  function download(){
    const lines=['# '+words.title+' · '+words.modes.favorites,'',words.limits,''];
    for(const id of saved){
      const r=rows.get(id);
      lines.push('## '+groups.get(r.tool).title+' · '+r.title,'',
        $('.location',r.el).textContent,'',r.win?'macOS · '+r.action+' / Windows · '+r.win:r.action,'',r.how,'');
      for(const p of all('.limited,.condition,.check,.try',r.el)){
        const label=$('b',p)?.textContent;
        const value=$('code',p)?.textContent||p.textContent.slice(label?.length||0);
        if(label)lines.push('**'+label+'**','');
        lines.push(value,'');
      }
      for(const ref of all('.src a',r.el))lines.push('- ['+ref.textContent.replace(' ↗','')+']('+ref.href+')');
      lines.push('',publicLink(r.id),'');
    }
    const link=document.createElement('a');
    const object=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'}));
    link.href=object;link.download='coding-shortcuts-'+document.documentElement.lang+'.md';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(object),10000);notice(words.downloaded);
  }
  $('#download').addEventListener('click',download);
  // file: readers can treat an adjacent download as a navigation. Regenerate
  // the same local file from the build-time copy, without fetching any URL.
  if(location.protocol==='file:'){
    const localFile=$('#lab a[download]');
    localFile.href=URL.createObjectURL(new Blob([words.practiceFile],{type:'application/octet-stream'}));
  }
  const $books=$('#books');
  let starred=false, fixed=false, reverse=false;
  function renderBooks(){
    const data=[{id:12,title:words.lab.book},{id:37,title:words.lab.book}];
    const selected=data[1];
    if(reverse)data.reverse();
    const bookRows=all('li',$books);
    const chosen=data.filter(book=>starred&&(fixed?book.id===selected.id:book.title===selected.title));
    for(const book of data){
      const el=bookRows.find(r=>Number(r.dataset.no)===book.id);
      const on=chosen.includes(book);
      put($('b',el),on?'★':'☆');el.classList.toggle('hit',on);$books.append(el);
    }
    put($('#outcome'),!starred?words.lab.watch:chosen.length===1&&chosen[0].id===37?words.lab.good:words.lab.bad);
    put($('#method'),fixed?words.lab.fix:words.lab.built);
    put($('#fixBooks'),fixed?words.lab.applied:words.lab.retry);
    put($('#starBook'),starred?words.lab.again:words.lab.verify);
    setPressed($('#fixBooks'),fixed);
  }
  $('#starBook').addEventListener('click',()=>{
    starred=!starred;if(!starred)reverse=fixed=false;renderBooks();
  });
  $('#flipBooks').addEventListener('click',()=>{reverse=!reverse;renderBooks();});
  $('#fixBooks').addEventListener('click',()=>{fixed=!fixed;starred=true;renderBooks();});
  $('#all').addEventListener('toggle',e=>{
    const el=e.target.closest('.entry');
    if(!el)return;
    if(scripted.has(e.target)){
      const wanted=scripted.get(e.target);scripted.delete(e.target);
      if(wanted===e.target.open)return;
    }
    updateExpand();
    if(e.target.open&&!el.hidden&&state.focus!==el.id){
      state.focus=el.id;
      address(true);
    }else if(!e.target.open&&state.focus===el.id){
      state.focus='';
      address();
    }
  },true);
  document.addEventListener('click',evt=>{
    const el=evt.target.closest('button,a');
    if(!el||evt.defaultPrevented||evt.metaKey||evt.ctrlKey||evt.shiftKey||evt.altKey)return;
    const row=rows.get(el.closest('.entry')?.id);
    if(el.matches('.starter a[href^="#"],.lab-refs a')){
      const linked=rows.get(el.hash.slice(1));
      if(linked){
        evt.preventDefault();reset('all',linked.tool);state.focus=linked.id;
        $('.starter').open=false;
        address(true);route(true);
      }
      return;
    }
    if(el.dataset.copy){copy(el,row);return;}
    if(el.classList.contains('star')&&row){star(row);return;}
    if(el.dataset.mode){evt.preventDefault();setMode(el.dataset.mode);return;}
    if(el.dataset.compare){state.compare=el.dataset.compare;change();return;}
    if(el.dataset.gems){
      if(el.dataset.gems==='random'){
        const options=visible.filter(r=>r.id!==state.focus&&!r.expired);
        const chosen=options[Math.floor(Math.random()*options.length)]||visible.find(r=>!r.expired);
        if(chosen){closeOthers(chosen);state.focus=chosen.id;disclose(chosen,true);address(true);toRow(chosen);}
      }else{
        state.gems=el.dataset.gems;
        if(state.tool&&!groups.get(state.tool).items.some(inMode))state.tool='';
        change();
      }
      return;
    }
    if(el.dataset.lab){state.tool=el.dataset.lab;change(true,false);return;}
    if(el.matches('.sidebar a,.more-tool,.all-tools,#expandAll')){
      evt.preventDefault();
      byTool(knownTool(el.hash.slice(1)),el.matches('.sidebar a')&&['favorites','gems'].includes(state.mode));
    }
  });
  backToTop.addEventListener('click',()=>{top();q.focus({preventScroll:true});});
  window.addEventListener('scroll',()=>{
    if(backToTop.hidden!==(scrollY<450)){
      backToTop.hidden=scrollY<450;
      document.body.classList.toggle('scrolled',!backToTop.hidden);
    }
  },{passive:true});
  window.addEventListener('storage',e=>{if(!e.key||e.key==='pkb-stars-v1')showSaved();});
  window.addEventListener('hashchange',()=>route());
  window.addEventListener('popstate',()=>route());
  window.addEventListener('pageshow',e=>{if(e.persisted){showSaved();route(true);}});
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  document.body.classList.add('ready');
  route(true);
  // A browser may scroll to the fragment after it fires DOMContentLoaded.
  const initialHref=location.href;
  if(location.hash)window.addEventListener('load',()=>{
    if(location.href!==initialHref)return;
    requestAnimationFrame(()=>{
      if(location.href!==initialHref)return;
      const row=rows.get(state.focus);
      if(row)toRow(row);else top();
    });
  },{once:true});
})();
