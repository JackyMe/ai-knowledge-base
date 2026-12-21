/* Progressive field lookup shared by the course and the standalone reference. */
(() => {
  const root = document.querySelector('.field-directory');
  if (!root) return;
  const input = root.querySelector('#configSearch');
  const reset = root.querySelector('#configClear');
  const fresh = root.querySelector('[data-new]');
  const count = root.querySelector('#configCount');
  const initial = count.textContent;
  const retired = root.querySelector('#config-retired');
  let interacted = false;
  for (const name of ['input','pointerdown','keydown']) {
    root.addEventListener(name,()=>{interacted=true;},{once:true,capture:true});
  }
  const normalize = text => text.normalize('NFKC').toLowerCase().trim();
  const groups = [...root.querySelectorAll('.reference-group')];
  const shortcuts = new Map([...root.querySelectorAll('.field-shortcuts a')].map(a=>[a.hash.slice(1),a.textContent]));
  const cards = [...root.querySelectorAll('.config-field')].map(el => {
    const key = normalize(el.querySelector('h4').textContent);
    return {el, key, added: !!el.querySelector('.field-type small'),
      text: normalize([key, shortcuts.get(el.id), el.querySelector('p').textContent, el.querySelector('.field-type code').textContent,
        el.closest('details').querySelector('summary span').textContent].join(' '))};
  });
  // Config files contain real identifiers where the documentation uses <id> placeholders.
  const patterns = cards.filter(c => c.key.includes('<')).map(({key,el}) => {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return {el, pattern: new RegExp('^' + escaped.replace(/<[^>]+>/g, '[^.\\s]+') + '$')};
  });
  const older = [...retired.querySelectorAll('[data-previous]')];
  let opened;
  function filter() {
    const text = normalize(input.value);
    const addedOnly = fresh.getAttribute('aria-pressed') === 'true';
    const active = !!text || addedOnly;
    if (active && !opened) opened = new Set(groups.filter(group => group.open));
    const exact = cards.filter(c => c.key === text).map(c => c.el);
    // Exact literal IDs such as model_providers.gcp.base_url take priority.
    if (!exact.length && text.includes('.')) {
      for (const {el,pattern} of patterns) if (pattern.test(text)) exact.push(el);
    }
    const words = text.split(/\s+/);
    let total = 0;
    for (const {el,added,text:body} of cards) {
      el.hidden = (addedOnly && !added) || (exact.length ? !exact.includes(el) : !words.every(w=>body.includes(w)));
      if (!el.hidden) total++;
    }
    for (const group of groups) {
      const matches = group.querySelectorAll('.config-field:not([hidden])').length;
      group.hidden = !matches;
      group.querySelector('.group-count').textContent = matches;
      if (active) group.open = !!matches;
      else if (opened) group.open = opened.has(group);
    }
    const oldMatch = text && !total && !addedOnly && older.find(el => normalize(el.querySelector('code').textContent).includes(text));
    if (oldMatch) {
      retired.open = true;
      retired.dataset.auto = 'true';
    } else if (retired.dataset.auto) {
      delete retired.dataset.auto;
      retired.open = false;
    }
    if (!active) opened = null;
    count.textContent = !active ? initial : total ? total + ' / ' + cards.length :
      oldMatch ? retired.querySelector('summary').textContent : count.dataset.empty;
    reset.disabled = !active;
  }
  function clear() {
    input.value = '';
    fresh.setAttribute('aria-pressed', 'false');
    filter();
  }
  function reveal(id) {
    const element = document.getElementById(id);
    if (!element || !root.contains(element)) return;
    // Keep the filtered matches when the reader follows one of them.
    if (opened && (element.closest('.reference-group[hidden]') || element.closest('.config-field[hidden]'))) clear();
    for (let node=element;node && node!==root;node=node.parentElement) {
      if (node.tagName==='DETAILS') node.open=true;
    }
  }
  input.addEventListener('input', filter);
  input.addEventListener('keydown',event=>{
    if (event.isComposing || event.keyCode===229) return;
    if (event.key==='Escape') { event.preventDefault();clear(); }
    if (event.key==='Enter') {
      event.preventDefault();
      const target=root.querySelector('.config-field:not([hidden]) h4 a') ||
        (retired.dataset.auto && root.querySelector('[href="#config-retired"]'));
      if (target) {
        input.blur();
        target.click();
        const id=target.hash.slice(1);
        requestAnimationFrame(()=>{if (location.hash===target.hash) locate(id,true);});
      }
    }
  });
  fresh.addEventListener('click',()=>{
    fresh.setAttribute('aria-pressed',String(fresh.getAttribute('aria-pressed')!=='true'));
    filter();
  });
  reset.addEventListener('click',()=>{clear();input.focus();});
  function locate(id, focus=false) {
    const target=id && document.getElementById(id);
    if (!target || !root.contains(target)) return;
    reveal(id);
    // Restoring a filter changes the height above the selected card.
    if (focus) {
      const link=target.querySelector('h4 a, summary');
      link?.focus({preventScroll:true});
    }
    target.scrollIntoView({behavior:'instant',block:'start'});
  }
  document.addEventListener('chapterchange',e=>locate(e.detail.anchor,true));
  addEventListener('hashchange',()=>locate(location.hash.slice(1),true));
  root.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if (!a || event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (a.hash===location.hash) locate(a.hash.slice(1),true);
  });
  root.querySelector('.field-filter').hidden=false;
  filter();
  const id=location.hash.slice(1);
  locate(id);
  // On reload the browser may restore a pixel position from a different set of open sections.
  if (id) addEventListener('pageshow',()=>requestAnimationFrame(()=>{
    if (!interacted && location.hash.slice(1)===id) locate(id);
  }),{once:true});
  for (const link of document.querySelectorAll('.standalone .topbar [hreflang]')) {
    const sync=()=>{link.hash=root.contains(document.getElementById(location.hash.slice(1)))?location.hash:'';};
    sync();
    addEventListener('hashchange',sync);
  }
})();
