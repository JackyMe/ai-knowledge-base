#!/usr/bin/env python3
"""Offline contracts for the action library, reference links and executable exercise."""
import json
import re
import runpy
import subprocess
import sys
from collections import Counter
from datetime import date
from html import unescape
from urllib.parse import urlsplit
sys.dont_write_bytecode = True
from shortcut_data import (ROOT, DATA, LANGS, TOOLS, KINDS, GOALS, SURFACES, GUIDES, LAB, PLAY,
                           suffix, read, records, permalink, localized, index_records)

builder = runpy.run_path(str(ROOT / 'scripts/build-shortcuts.py'))
compare = builder['compare_index']()
all_rows = {}
sources = set()
dates = set()
valid = re.compile(r'^[a-z][a-z0-9-]*$')
base_fields = {'id','surface','kind','goal','action','sources','gem','origin','level','tags',*LANGS}
optional = {'example','note','win','expires','nocopy'}
assert {f.stem for f in DATA.glob('*.json')} == set(TOOLS)
for d in records():
    tool=d['tool']
    date.fromisoformat(d['reviewed'])
    dates.add(d['reviewed'])
    assert d['version'] and sum(i['level']=='start' for i in d['items'])==5,tool
    assert set(d['sources'])=={k for r in d['items'] for k in r['sources']},tool
    for ref in d['sources'].values():
        address=urlsplit(ref['url'])
        assert address.scheme=='https' and address.hostname and ref['title'].strip(),ref
        assert not address.username and not address.password,ref
        sources.add(ref['url'])
    for item in d['items']:
        uid=permalink(tool,item)
        assert valid.fullmatch(item['id']) and uid not in all_rows,uid
        assert base_fields<=item.keys()<=base_fields|optional,(uid,item.keys()-base_fields-optional)
        assert item['kind'] in KINDS and item['surface'] in SURFACES and item['goal'] in GOALS,uid
        assert item['level'] in ('start','more') and type(item['gem']) is bool,uid
        assert item['origin'] in ('official','practice','lab') and item['sources'],uid
        assert item['tags'].strip() and len(item['sources'])==len(set(item['sources'])),uid
        if item.get('expires'):
            assert date.fromisoformat(item['expires']) >= date.fromisoformat(d['reviewed']),uid
        if 'win' in item:assert item['kind']=='key' and item['win'].strip()!=item['action'],uid
        for key in ('action','example','note'):
            if key not in item:continue
            val=item[key]
            if isinstance(val,str):
                assert key=='action' and val.strip() and item['kind'] not in ('prompt','path'),uid
            else:
                assert set(val)==set(LANGS) and all(v.strip() for v in val.values()),uid
        for lang in LANGS:
            assert len(item[lang])==3 and all(isinstance(v,str) and v.strip() for v in item[lang]),uid
            action=localized(item['action'],lang)
            assert not re.search(r'<(?:script|iframe|img|a\b|link\b|style)|sk-[A-Za-z0-9]{18}',action,re.I),uid
            if item['kind']=='terminal':
                assert not action.lstrip().startswith(('$ ', '> ', '/')),uid
                # Parse the shell syntax without executing it.
                subprocess.run(['sh','-n'],check=True,input=action,text=True)
        all_rows[uid]=(d,item)
assert set(PLAY)<=all_rows.keys()
for mode,group in compare.items():
    assert group.keys()<=all_rows.keys(), (mode,group.keys()-all_rows.keys())
    if mode.startswith('ctrl'):
        for uid in group:
            _,item=all_rows[uid]
            keys={re.sub(r'[ +]','',k.lower()) for k in (item['action'],item.get('win',''))}
            assert mode in keys,(mode,uid,keys)
for uid in ('claude-code-buddy','claude-code-rewind','antigravity-rewind','grok-build-allow-toggle',
            'antigravity-quick-approve','copilot-undo','opencode-undo','kimi-undo','trae-undo'):
    assert all_rows[uid][1]['nocopy'],uid
assert compare['undo']['antigravity-rewind']=='both' and compare['undo']['codex-rewind']=='talk'
assert compare['undo']['antigravity-transcript']=='talk'
assert compare['ctrlk']['antigravity-quick-approve']=='warn'
assert compare['ctrlo']['grok-build-allow-toggle']=='warn'
for tool,links in LAB.items():
    for link in links:assert tool+'-'+link in all_rows
baseline=read('ui/zh')
def keys(d):
    return {k:keys(v) if isinstance(v,dict) else bool(v.strip()) for k,v in d.items()}
for lang in LANGS:
    ext=suffix(lang)
    ui=read('ui/'+lang)
    assert keys(ui)==keys(baseline),lang
    assert set(ui['compare'])==set(compare)
    assert set(ui['kind'])=={'any',*KINDS} and set(ui['goal'])=={'any',*GOALS}
    assert set(ui['surface'])=={'any',*SURFACES} and set(ui['about'])==set(TOOLS)
    html=(ROOT/f'topics/shortcuts{ext}.html').read_text()
    home=(ROOT/f'index{ext}.html').read_text()
    assert f'href="topics/shortcuts{ext}.html"' in home and 'shortcut-search.js' in home,lang
    assert ui['meta'].format(count=len(all_rows),tools=len(TOOLS)) in home
    assert f'data-last-reviewed datetime="{min(dates)}"' in html
    rendered=dict(re.findall(r'<article id="([\w-]+)" class="entry"(.*?)</article>',html,re.S))
    assert set(rendered)==set(all_rows),lang
    for uid,part in rendered.items():
        d,item=all_rows[uid]
        plain=unescape(part)
        assert all(t in plain for t in item[lang]),(lang,uid)
        assert localized(item['action'],lang) in plain,(lang,uid)
        assert all(d['sources'][k]['url'] in plain for k in item['sources']),(lang,uid)
        if item.get('nocopy'):
            assert 'data-copy="action"' not in part and 'data-copy="snippet"' not in part,uid
        if item['kind'] in ('key','path'):assert 'data-copy="action"' not in part,uid
        if item.get('expires'):assert 'data-expires=' in part,uid
    js=(ROOT/('assets/js/search-index'+ext.replace('.','-')+'.js')).read_text()
    loaded=json.loads(js.split('const CONTENT_INDEX=',1)[1].rstrip().removesuffix(';'))
    actual=[{k:v for k,v in c.items() if k!='href'} for c in loaded if c['href']==f'topics/shortcuts{ext}.html']
    assert actual==list(index_records(lang)),lang
    for tool in GUIDES:
        page=builder['guide_url'](tool,lang).split('#')[0]
        body=(ROOT/'topics'/page).read_text()
        assert body.count('<!-- tool-desk:start -->')==1 and f'shortcuts{ext}.html#{tool}' in body,page
    for key in ('book.cjs','node book.cjs','[37]','[12,37]'):
        assert key in html,(lang,key)
    # Execute only the authored local exercise and the exact solution offered to the reader.
    example=(ROOT/'assets/downloads/book.cjs').read_text()
    ui_payload=json.loads(re.search(r'<script type="application/json" id="desk-strings">(.*?)</script>',html,re.S)[1])
    assert ui_payload['practiceFile']==example
    assert ui['takeaway'].keys()==compare.keys()
    failure=subprocess.run(['node','-'],input=example,text=True,capture_output=True)
    assert failure.returncode and 'AssertionError' in failure.stderr,lang
    solution=unescape(re.search(r'<code>(function starred\(items, chosen\).*?)</code>',html,re.S)[1])
    function,reverse=solution.split('\nassert.deepEqual(',1)
    corrected=re.sub(r'function starred.*?\n}',lambda _: function,example,flags=re.S)
    corrected=corrected.replace("console.log('PASS');","assert.deepEqual("+reverse+"\nconsole.log('PASS');")
    run=subprocess.run(['node','-'],input=corrected,text=True,capture_output=True)
    assert run.returncode==0 and run.stdout.strip()=='PASS',run.stderr

kinds=Counter(item['kind'] for _,item in all_rows.values())
origins=Counter(item['origin'] for _,item in all_rows.values())
print(f'PASS: {len(TOOLS)} coding tools, {len(all_rows)} actions × {len(LANGS)} languages, {len(sources)} source URLs, {len(compare)} comparisons')
print(dict(kinds), dict(origins))
print('PASS: shell syntax, localized contents and search entries, selected safety constraints, original failure and fixed exercise')
