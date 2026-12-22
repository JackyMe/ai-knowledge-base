#!/usr/bin/env python3
"""Build the localized coding-tool reference, its entry points and catalog records."""
import json
import re
import sys
from html import escape as e
sys.dont_write_bytecode = True
from shortcut_data import (ROOT, LANGS, TOOLS, GUIDES, LAUNCH, FURTHER, PLAY, COMPARE, TASKS, LAB, read,
                           suffix, records, localized, permalink, index_records)

BRAND = {'zh':'AI 知识库', 'en':'AI Knowledge Base', 'ja':'AI ナレッジベース', 'ko':'AI 지식 베이스'}
MARK = dict(zip(TOOLS, ['>_', '✳', 'A', '◎', 'G', 'O', 'K', 'T']))
GLYPHS = {
    'search':'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
    'copy':'<rect x="8" y="8" width="12" height="13" rx="2.2"/><path d="M15 5V4c0-1-1-1.5-2-1.5H5c-1.2 0-2 .7-2 2V13a2 2 0 0 0 2 2"/>',
    'favorite':'<path d="m12 2.5 3.1 6.1 6.8 1-4.9 4.8 1.2 6.9L12 18l-6.2 3.3L7 14.4 2 9.6l6.9-1Z"/>',
    'gems':'<path d="M10 4q1.5 7.7 8.5 9Q11.5 14.3 10 22q-1.5-7.7-8.5-9Q8.5 11.7 10 4Zm9-3v6m-3-3h6"/>',
    'compare':'<path d="M3 7h18l-4-4m4 14H3l4 4"/>',
    'daily':'<path d="m14 2-11 12h8l-1 8 11-13h-8Z"/>',
    'lab':'<path d="M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h3"/>',
    'all':'<path d="M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z"/>',
    'link':'<path d="m9 15 6-6m-4-2 3-3a4.3 4.3 0 0 1 6 6l-3 3m-4 4-3 3a4.3 4.3 0 1 1-6-6l3-3"/>',
    'down':'<path d="m6 9 6 6 6-6"/>',
    'info':'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4m0-4v.5"/>',
}

def icon(key):
    return f'<svg class="glyph" aria-hidden="true"><use href="#symbol-{key}"/></svg>'


def mark(tool):
    return f'<span class="tool-mark m-{tool}" aria-hidden="true">{e(MARK[tool])}</span>'


def clean_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c').replace('>', r'\u003e')


def strip_generated(raw, name):
    return re.sub(r'<!-- '+name+r':start -->.*?<!-- '+name+r':end -->', '', raw, flags=re.S)


def wrap(name, text):
    return f'<!-- {name}:start -->{text}<!-- {name}:end -->'


def update_registry(lang, ui):
    ext = suffix(lang)
    path = ROOT / f'assets/js/topics{ext}.js'
    entries = [{'id':k,'label':v} for k,v in TOOLS.items()]
    topic = dict(href=f'topics/shortcuts{ext}.html', title=ui['title'], desc=ui['desc'], tag=ui['tag'],
                 keywords='命令速查 常用命令 快捷键 隐藏彩蛋 编程助手 keyboard shortcuts commands キーバインド コマンド 단축키 명령어',
                 sections=entries)
    raw = path.read_text(encoding='utf-8')
    start, end = '  /* shortcuts:start */', '  /* shortcuts:end */'
    data = start+'\n  '+json.dumps(topic,ensure_ascii=False,indent=2).replace('\n','\n  ')+',\n'+end
    if start in raw:
        raw = raw[:raw.index(start)] + data + raw[raw.index(end)+len(end):]
    else:
        loc = 'const TOPICS = [\n'
        assert raw.count(loc)==1
        raw = raw.replace(loc,loc+data+'\n')
    path.write_text(raw, encoding='utf-8')


def header(home, lang, ui):
    top = re.search(r'<header class="topbar">.+?</header>', home, re.S)[0]
    top = re.sub(r'<nav class="main-nav".*?</nav>', '', top, flags=re.S)
    top = re.sub(r'<a class="github".*?</a>', '', top)
    return top.replace('href="index','href="../index').replace('</a>',
              '</a><span class="trail" aria-hidden="true">/</span><span class="trail">'+e(ui['feature'])+'</span>',1)


def update_home(lang, ui, total):
    ext = suffix(lang)
    path = ROOT / f'index{ext}.html'
    doc = path.read_text(encoding='utf-8')
    intro = ui['meta'].format(count=total,tools=len(TOOLS))
    card = f'''<aside class="start-panel">
<a class="feature desk-promo" href="topics/shortcuts{ext}.html">
  <div class="feature-label">{e(intro)}</div>
  <strong>{e(ui['feature'])}</strong><p>{e(ui['featureDesc'])}</p>
  <span class="feature-go">{e(ui['featureGo'])} ↗</span>
  <img class="signal" src="assets/img/command-keys.svg" alt="" width="220" height="195">
</a>
</aside>'''
    doc,n = re.subn(r'<aside class="start-panel">.*?</aside>',lambda m:card,doc,flags=re.S)
    assert n==1, path
    doc=strip_generated(doc,'desk-labels')
    desk_labels={k:ui[k] for k in ('modes','compare','takeaway','about','surface','kind')}
    block=wrap('desk-labels','<script type="application/json" id="desk-labels">'+clean_json(desk_labels)+'</script>')
    script = '<script src="assets/js/shortcut-search.js"></script>'
    if script not in doc:
        marker='<script src="assets/js/home.js"></script>'
        assert marker in doc
        doc=doc.replace(marker,script+marker)
    doc=doc.replace(script,block+script)
    path.write_text(doc,encoding='utf-8')
    return header(doc,lang,ui)


def guide_url(tool, lang):
    page, anchor = GUIDES[tool]
    return f'{page}{suffix(lang)}.html#{anchor}'


def update_guide(data, lang, ui):
    tool = data['tool']
    path, anchor = guide_url(tool,lang).split('#')
    file = ROOT / 'topics' / path
    doc = strip_generated(file.read_text(encoding='utf-8'), 'tool-desk')
    index = doc.index(f'<section id="{anchor}">')
    loc = '<div class="lesson-content">' if lang=='zh' and tool in ('codex','claude-code') else '</h2>'
    at = doc.index(loc,index) + len(loc)
    assert at < doc.index('</section>',index)
    dest = 'shortcuts'+suffix(lang)+'.html'
    main = ui['guideCTA'].format(n=len(data['items']))
    links = f'<aside class="desk-links"><a href="{dest}#{tool}"><b>{e(main)} ↗</b></a>'
    links += f'<a href="{dest}#compare">{e(ui["modes"]["compare"])}</a>'
    links += f'<a href="{dest}?tool={tool}#gems">{e(ui["modes"]["gems"])}</a>'
    if tool in LAB:
        links += f'<a href="{dest}?tool={tool}#lab">{e(ui["modes"]["lab"])}</a>'
    doc = doc[:at] + wrap('tool-desk',links+'</aside>') + doc[at:]
    doc=strip_generated(doc,'desk-search')
    if lang=='zh' and tool in ('codex','claude-code'):
        data=next(d for d in index_records('zh') if d['id']==tool)
        actions=clean_json(data['actions'])
        scripts=(f'<script type="application/json" id="course-actions">{actions}</script>'
                 '<script src="../assets/js/shortcut-search.js"></script>')
        before='<script src="../assets/js/learning-guides.js"></script>'
        assert before in doc
        doc=doc.replace(before,wrap('desk-search',scripts)+before)
    doc=strip_generated(doc,'desk-entry')
    if lang!='zh' or tool not in ('codex','claude-code'):
        start=doc.index('<p class="lead">',doc.index('<main'))
        spot=doc.index('</p>',start)+4
        go=f'<p class="desk-entry"><a href="{dest}#{tool}">{e(main)} ↗</a></p>'
        doc=doc[:spot]+wrap('desk-entry',go)+doc[spot:]
    file.write_text(doc,encoding='utf-8')


def copy_button(ui, attr, label='', tiny=False):
    title=e(ui['copy']+' '+label).strip()
    return (f'<button type="button" class="copy js-only" data-copy="{attr}" title="{title}" aria-label="{title}">'
            + icon('copy') + ('' if tiny else f'<span>{e(ui["copy"])}</span>') + '</button>')


def snippet(text, ui, allow=True):
    copy = copy_button(ui,'snippet') if allow else ''
    return f'<div class="sample"><code>{e(text)}</code>{copy}</div>'


def example_location(tool, item, ui, lang):
    # Some session commands are followed by a different action in the OS shell.
    name=permalink(tool,item)
    if name in ('codex-profile','grok-build-keymap'):
        return 'TOML'
    if name in ('codex-rename','codex-review','grok-build-resume','grok-build-model',
                'codex-help','claude-code-cli-help','claude-code-resume','claude-code-agents','grok-build-version'):
        return ui['where']['terminal']
    if name in ('trae-rules','trae-command'):
        return ui['kind']['prompt']
    return ui['where']['slash']


def start_here(data, ui):
    labels=ui['first']
    lines=[]
    for d in data:
        tool=d['tool']
        command,help_key,link,source=LAUNCH[tool]
        cn=' · '+labels['cn'] if tool=='trae' else ''
        href=e(d['sources'][source]['url'])
        lines.append(f'<li><a href="{href}" target="_blank" rel="noopener noreferrer">{TOOLS[tool]}{cn} ↗</a>'
                     f'<code>{command}</code><a href="#{tool}-{link}">{help_key} →</a></li>')
    return (f'<details class="starter"><summary>{icon("info")}{labels["label"]}</summary>'
            f'<p>{labels["desc"]}</p><p>{labels["target"]}</p><ul>'
            f'<li><b>{ui["tools"]}</b><b>{labels["start"]}</b><b>{labels["next"]}</b></li>'
            +''.join(lines)+f'</ul><p>{labels["fix"]}</p></details>')


def render_item(data, item, ui, lang):
    tool=data['tool']
    name=permalink(tool,item)
    title,how,check=map(e,item[lang])
    kind=item['kind']
    surface=item['surface']
    raw=localized(item['action'],lang)
    short=raw
    if kind=='prompt':
        short=ui['kind'][kind]+' ↘'
    elif kind=='slash' and isinstance(item['action'],dict):
        short=raw.split()[0]+' …'
    elif kind in ('slash','terminal') and (len(raw)>32 or '\n' in raw):
        short = (raw.split()[0] if kind=='slash' else ' '.join(raw.split()[:2]))+' …'
    elif kind=='path' and len(raw)>38:
        short=raw.split(' → ')[0][:28]+' …'
    tag='kbd' if kind=='key' else 'code'
    visible=e(short)
    if 'win' in item:
        visible=f'<span class="mac">{visible}</span><span class="win">{e(item["win"])}</span>'
    if surface=='cli' and kind=='terminal':
        location=ui['where'][kind]
    elif kind=='prompt':
        location=ui['surface'][surface]+' · '+ui['where']['prompt']
    else:
        location=(ui['where']['cli'] if surface=='cli' else ui['surface'][surface])+' · '+ui['where'][kind]
    src=[]
    for ref in item['sources']:
        source=data['sources'][ref]
        src.append(f'<a target="_blank" rel="noopener noreferrer" href="{e(source["url"])}">{e(source["title"])} ↗</a>')
    chapter=next((k for k,keys in FURTHER.get(tool,{}).items() if item['id'] in keys.split()),'')
    related=''
    if chapter:
        target=GUIDES[tool][0]+suffix(lang)+'.html#'+chapter
        related=f'<a class="deeper" href="{target}">{e(ui["openGuide"])} →</a>'
    flags=('s' if item['level']=='start' else '')+('g' if item['gem'] else '')+('p' if name in PLAY else '')
    expiry=item.get('expires')
    limited=f'<span class="limited">{e(ui["limited"].format(date=expiry))}</span>' if expiry else ''
    copyable=kind not in ('key','path') and not item.get('nocopy')
    copy=copy_button(ui,'action',item[lang][0],True) if copyable and raw==short else ''
    large=snippet(raw,ui,copyable) if raw!=short else ''
    note=f'<p class="condition"><b>{ui["note"]}</b>{e(item["note"][lang])}</p>' if item.get('note') else ''
    example=''
    if item.get('example'):
        label=example_location(tool,item,ui,lang)
        example=(f'<div class="try"><b>{ui["example"]} · {label}</b>'
                 +snippet(item['example'][lang],ui,not item.get('nocopy'))+'</div>')
    date=f' data-expires="{expiry}"' if expiry else ''
    status=f'{ui["save"]} · {title}'
    if item.get('nocopy') and not limited and kind in ('slash','terminal') and item['id'] not in ('undo','rewind'):
        limited=f'<span class="caution">{ui["nested"]}</span>'
    return f'''<article id="{name}" class="entry" data-type="{kind}" data-goal="{item['goal']}" data-surface="{surface}" data-flags="{flags}" data-origin="{item['origin']}" data-tags="{e(item['tags'])}"{date}>
<details><summary><span class="entry-title"><strong>{title}</strong><span class="location"><span class="owner">{TOOLS[tool]} · </span>{e(location)}</span>{limited}</span>
<span class="stroke"><{tag} class="action" dir="auto">{visible}</{tag}></span><span class="comparison"></span>{icon('down')}</summary>
<div class="body"><p class="how">{how}</p>{note}{large}<p class="check"><b>{ui['check']}</b>{check}</p>{example}
<div class="evidence"><span>{e(ui['origin'][item['origin']])}</span>{related}<button type="button" class="link js-only" data-copy="link">{icon("link")}{ui['copyLink']}</button></div>
<p class="src">{' '.join(src)}</p></div></details>
<div class="row-actions js-only">{copy}<button type="button" class="star" aria-pressed="false" aria-label="{status}" title="{status}">{icon('favorite')}</button></div></article>'''


def render_section(data, lang, ui):
    tool = data['tool']
    detail = ''
    if tool in GUIDES:
        detail=f'<a class="open-guide" href="{guide_url(tool,lang)}">{e(ui["openGuide"])} ↗</a>'
    version=data['version']
    if version[:1].isdigit():version='CLI '+version
    n=len(data['items'])
    more=ui['allcount'].format(n=n)
    items='\n'.join(render_item(data, item, ui, lang) for item in data['items'])
    return f'''<section id="{tool}">
<div class="product">{mark(tool)}<h2>{TOOLS[tool]}</h2><small>{e(version)}</small>{detail}<a href="#{tool}" class="more-tool js-only">{e(more)} →</a></div>
<p class="about">{e(ui['about'][tool])}</p>
<div class="entries">
{items}
</div></section>'''


def choices(fields):
    return ''.join(f'<option value="{k if k!="any" else ""}">{e(v)}</option>' for k,v in fields.items())


def press_group(group, name):
    return ''.join(f'<button type="button" data-{name}="{k}" aria-pressed="false">{e(v)}</button>' for k,v in group.items())


def render_lab(ui):
    t=ui['lab']
    tools=''.join(f'<button type="button" aria-pressed="false" data-lab="{k}">{mark(k)}{TOOLS[k]}</button>' for k in LAB)
    practice=[]
    for pos, (k,a) in enumerate((('two','plan'),('three','side'),('four','next')), start=2):
        prefix = {'plan':'/plan ', 'side':'/btw ', 'next':''}[a]
        practice.append(f'''<div class="lab-step"><h3><span>{pos}</span>{t[k]}</h3>{snippet(prefix+t[a],ui)}
<p>{t[a+'Check']}</p><div class="lab-refs">''' + ' '.join(f'<a data-lab-ref="{tool}" href="#{tool}-{ids[pos-2]}">{TOOLS[tool]} · {("/plan","/side" if tool=="codex" else "/btw","/diff")[pos-2]} ↗</a>' for tool,ids in LAB.items()) + '</div></div>')
    solution = 'function starred(items, chosen) {\n  return items.filter(book => book.id === chosen.id).map(book => book.id);\n}\nassert.deepEqual(starred(books, books[0]), [12]);'
    return f'''<div id="lab">
<h2>{e(t['title'])}</h2><p>{t['subtitle']}</p>
<div class="lab-panel js-only"><div class="lab-intro"><h3><span>1</span>{t["one"]}</h3>
<p>{t['begin']}</p><button type="button" id="starBook">{t['verify']}</button>
<button type="button" id="flipBooks">{t['order']}</button><button type="button" id="fixBooks" aria-pressed="false">{t["retry"]}</button></div>
<div class="simulation"><b id="method">{t["built"]}</b><ol id="books"><li data-no="12"><span>12</span>{t["book"]}<b>☆</b></li><li data-no="37"><span>37</span>{t["book"]}<b>☆</b></li></ol>
<p id="outcome" role="status">{t['watch']}</p></div></div>
<noscript><p>{t["bad"]} {t["good"]}</p></noscript>
<div class="lab-choice js-only" role="group" aria-label="{t['choose']}">{tools}</div>
<p>{t["env"]}</p>{''.join(practice)}
<details class="exercise"><summary>{t["more"]} · {t["code"]}</summary>
<a href="../assets/downloads/book.cjs" download="book.cjs">{t["file"]} ↓</a>
<p>{t["local"]}</p>{snippet(t['patch'],ui)}
<p>{t["check"]}</p>{snippet(solution,ui)}</details></div>'''


def compare_index():
    result={}
    for mode, ids in COMPARE.items():
        group={}
        assert len(ids) == len(TOOLS)
        for idx,(tool,keys) in enumerate(zip(TOOLS,ids)):
            effects = TASKS[mode][idx].split() if mode in TASKS and TASKS[mode][idx] else [''] * len(keys.split())
            assert len(effects)==len(keys.split()), (mode,tool,effects,keys)
            for k,label in zip(keys.split(),effects):
                group[f'{tool}-{k}']=label
        result[mode]=group
    return result


def build(lang):
    ext=suffix(lang)
    ui=read('ui/'+lang)
    data=list(records())
    total=sum(len(d['items']) for d in data)
    reviewed=min(d['reviewed'] for d in data)
    comparisons=compare_index()
    available={permalink(t["tool"],i) for t in data for i in t["items"]}
    assert all(set(group)<=available for group in comparisons.values())
    split_tasks={k:v for k,v in ui['compare'].items() if not k.startswith('ctrl')}
    split_keys={k:v for k,v in ui['compare'].items() if k.startswith('ctrl')}
    mobile_compare=f'<select id="compareChoice" aria-label="{ui["modes"]["compare"]}"><optgroup label="{ui["goal"]["any"]}">{choices(split_tasks)}</optgroup><optgroup label="{ui["keysTitle"]}">{choices(split_keys)}</optgroup></select>'
    top=update_home(lang, ui, total)
    update_registry(lang,ui)
    for d in data:
        if d['tool'] in GUIDES:
            update_guide(d,lang,ui)
    sections='\n'.join(render_section(d,lang,ui) for d in data)
    intro=start_here(data,ui)
    symbols=''.join(f'<symbol viewBox="0 0 24 24" id="symbol-{key}">{v}</symbol>' for key,v in GLYPHS.items())
    nav=''.join(f'<a href="#{d["tool"]}">{mark(d["tool"])}<span>{TOOLS[d["tool"]]}</span><small>{len(d["items"])}</small></a>' for d in data)
    modes=''.join(f'<a href="#{k}" data-mode="{k}">{icon("favorite" if k=="favorites" else k)}<span>{v}</span>'+('<small id="starCount">0</small>' if k=='favorites' else '')+'</a>' for k,v in ui['modes'].items())
    langs=''.join(f'<a href="shortcuts{suffix(k)}.html" lang="{k}" hreflang="{k}">{v}</a>' for k,v in zip(LANGS,['中文','English','日本語','한국어']) if k!=lang)
    payload={key:v for key,v in ui.items() if key not in ('about','desc','tag','featureGo','featureDesc','origin','tour','tips','first')}
    payload['comparison']=comparisons
    payload['play']=list(PLAY)
    payload['practiceFile']=(ROOT/'assets/downloads/book.cjs').read_text(encoding='utf-8')
    filters=''.join(f'<select id="{key}" aria-label="{ui[key]["any"]}">{choices(ui[key])}</select>' for key in ('goal','kind','surface'))
    options=choices({'any':ui['anyTool'],**TOOLS})
    doc=f'''<!doctype html><html lang="{'zh-CN' if lang=='zh' else lang}"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{ui["title"]} · {BRAND[lang]}</title>
<meta name="description" content="{e(ui['desc'])}">
<link rel="stylesheet" href="../assets/css/home.css">
<link rel="stylesheet" href="../assets/css/shortcuts.css">
<script src="../assets/js/i18n.js"></script>
<script defer src="../assets/js/theme-toggle.js"></script>
</head>
<body class="desk">
<svg class="symbols" aria-hidden="true" width="0" height="0">{symbols}</svg>
<a href="#main" class="skip-link">{ui['skip']}</a>
{top}
<main id="main" class="wrap" tabindex="-1">
<noscript><nav class="static-languages" aria-label="Languages">{langs}</nav></noscript>
<div class="intro"><div><h1>{ui['title']}</h1><p>{ui['strap']} <span>{ui["meta"].format(tools=len(TOOLS),count=total)}</span></p></div>
<div class="searchbar js-only" role="search">{icon('search')}<input type="search" id="q" aria-controls="results" placeholder="{e(ui['placeholder'])}" aria-label="{e(ui['shortPlaceholder'])}" autocomplete="off" maxlength="160"><button id="clearSearch" type="button" aria-label="{ui['clear']}" hidden>×</button><kbd>/</kbd></div></div>
<div class="layout">
<div class="rail"><div class="rail-body">
<div class="tool-heading">{ui['tools']}</div><a class="all-tools js-only" href="#all">{icon('all')}<span>{ui['anyTool']}</span><small>{total}</small></a>
<nav class="sidebar" aria-label="{ui["tools"]}">{nav}</nav>
<div class="extras"><details class="help"><summary>{icon('info')}{ui['tour']}</summary><p>{ui['tips']}</p><p>{ui['limits']}</p></details>
<p>{ui["reviewed"]} <time data-last-reviewed datetime="{reviewed}">{reviewed}</time></p></div>
</div></div>
<div class="workspace">
<nav class="modes js-only" aria-label="{ui['title']}">{modes}</nav>
<div class="controls js-only">{mobile_compare}<select id="tool" aria-label="{ui["tools"]}">{options}</select>{filters}
<select id="platform" aria-label="{ui['format']}"><option value="both">{ui['both']}</option><option value="mac">macOS</option><option value="win">Windows</option></select>
<button id="reset" type="button">{ui['reset']}</button></div>
<div id="compare" class="subpanel js-only"><div class="choices">{press_group(split_tasks,'compare')}</div>
<div class="choices shortcut-clash"><b>{ui['keysTitle']}</b>{press_group(split_keys,'compare')}</div><p id="compareMessage">{ui['compareHint']}</p></div>
<div id="gems" class="subpanel js-only"><div class="choices">{press_group(ui['gems'],'gems')}</div><p>{ui['playHint']}</p></div>
<div id="favorites" class="subpanel js-only"><p>{ui["saved"]}</p><button id="download" type="button">{ui["download"]} ↓</button></div>
{render_lab(ui)}
<div id="results">
{intro}
<div class="result-summary js-only" id="daily"><p role="status" id="resultCount"></p><div class="result-more"><button type="button" id="toggleList" aria-pressed="false">{ui["expand"]}</button><a href="#all" id="expandAll">{ui['allitems']} →</a></div></div>
<div id="empty" class="js-only" hidden><strong>{ui["empty"]}</strong><p>{ui['emptyHint']}</p><button type="button" id="again">{ui["reset"]}</button></div>
<div id="all">{sections}</div>
</div>
</div></div>
<div class="end">{ui['limits']} <a href="../index{ext}.html">{ui['home']} ↗</a></div>
</main>
<button type="button" id="top" class="to-top js-only" aria-label="{ui['top']}" hidden>↑</button>
<div id="notice" role="status"></div>
<dialog id="manual"><label for="manualText">{ui['manualCopy']}</label><textarea readonly id="manualText"></textarea><form method="dialog"><button>{ui['close']}</button></form></dialog>
<script type="application/json" id="desk-strings">{clean_json(payload)}</script>
<script src="../assets/js/study.js"></script>
<script src="../assets/js/shortcut-search.js"></script>
<script src="../assets/js/shortcuts.js"></script>
</body></html>
'''
    (ROOT/f'topics/shortcuts{ext}.html').write_text(doc, encoding='utf-8')
    print(f'{lang}: {len(data)} tools, {total} actions')


if __name__=='__main__':
    for locale in LANGS:
        build(locale)
