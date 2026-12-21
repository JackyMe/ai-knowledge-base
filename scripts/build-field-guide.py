#!/usr/bin/env python3
"""Publish attributed, hands-on lessons from the four field guide editions."""
import json
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KEYS = ['roles', 'spec', 'reproduce', 'grade', 'handoff', 'reuse']
SOURCES = [
    [('Ethan Mollick', 'https://www.oneusefulthing.org/p/centaurs-and-cyborgs-on-the-jagged')],
    [('Addy Osmani', 'https://addyosmani.com/blog/good-spec/')],
    [('Simon Willison · UI', 'https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/'),
     ('Red/green TDD', 'https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/')],
    [('Hamel Husain & Antaripa Saha', 'https://hamel.dev/blog/posts/benchmarks/'),
     ('Anthropic', 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents')],
    [('Anthropic', 'https://www.anthropic.com/research/effective-harnesses-for-long-running-agents')],
    [('Meituan', 'https://tech.meituan.com/2026/05/07/Agent-AI-Coding.html')],
]
EDITIONS = {
    'zh': ('AI 知识库', 'AI 入门与方法', '目录', '回到顶部', '阅读清单', '与 Codex 一起验收', '用 Claude Code 修改旧项目'),
    'en': ('AI Knowledge Base', 'AI fundamentals', 'Contents', 'Back to top', 'Reading list', 'Test with Codex', 'Edit a project with Claude Code'),
    'ja': ('AI ナレッジベース', 'AI の基礎と活用', '目次', '上へ戻る', '読書リスト', 'Codex で確認する', 'Claude Code で既存のコードを変更'),
    'ko': ('AI 지식 베이스', 'AI 기초와 활용', '목차', '맨 위로', '독서 목록', 'Codex로 확인하기', 'Claude Code로 기존 프로젝트 수정하기'),
}


def exercise(d):
    cases, explanations = [], []
    for i, (name, counts, note, answer, reason) in enumerate(d['cases']):
        if answer not in ('pass', 'fail') or not reason:
            raise ValueError(f'Missing verdict or explanation for {name}')
        inputs = ''.join(
            f'<label><input type="radio" name="run-{i}" value="{k}"> {e(d[k+"Label"])}</label>'
            for k in ('pass', 'fail'))
        cases.append(f'<fieldset data-answer="{answer}" aria-describedby="case-{i}"><legend>{e(name)} · {e(counts)}</legend><p id="case-{i}">{e(note)}</p>{inputs}</fieldset>')
        explanations.append(f'<p><strong>{e(name)} · {e(d[answer+"Label"])}</strong> {e(reason)}</p>')
    return f'''<form class="grade-lab" aria-labelledby="grade-title" data-missing="{e(d['check'])}" data-right="{e(d['right'])}" data-wrong="{e(d['wrong'])}">
<h3 id="grade-title">{e(d['scoreTitle'])}</h3><p>{e(d['scoreLabel'])}</p>
{''.join(cases)}
<button type="submit" disabled>{e(d['show'])}</button><button type="reset">{e(d['again'])}</button>
<output aria-live="polite"></output>
<details class="grade-explanation"><summary>{e(d['explain'])}</summary>{''.join(explanations)}</details></form>'''


def build(lang):
    home, tag, contents, top, books, codex, claude = EDITIONS[lang]
    d = json.loads((ROOT / f'content/field-guide/{lang}.json').read_text(encoding='utf-8'))
    suffix = '' if lang == 'zh' else '.' + lang
    filename = f'topics/field-guide{suffix}.html'
    title = e(d['title'])
    items, chapters, links = [], [], []
    for i, (key, c) in enumerate(zip(KEYS, d['chapters'], strict=True)):
        number = f'{i+1:02d}'
        heading = e(c['title'])
        links.append(f'<a href="#{key}"><span class="no">{number}</span><span>{heading}</span></a>')
        item = dict(id=key, label=c['title'])
        if key in ('spec','grade','handoff'):
            item['quick'] = True
        items.append(item)
        sources = ' · '.join(f'<a href="{u}" target="_blank" rel="noopener">{e(label)}</a>' for label, u in SOURCES[i])
        demos = [f'<a href="../assets/downloads/travel-cup.html" target="_blank" rel="noopener">{e(d["demo"])} ↗</a>']
        if key in ('roles', 'reproduce', 'handoff'):
            demos.append(f'<a href="../assets/downloads/travel-cup.html" download>{e(d["download"])} ↓</a>')
        if key == 'reuse':
            demos.append(f'<a href="../assets/downloads/reading-list.html?lang={lang}" target="_blank" rel="noopener">{books} ↗</a>')
        if key == 'spec':
            demos.append(f'<a href="codex-guide{suffix}.html#official-practice">{codex}</a>')
        if key == 'handoff':
            demos.append(f'<a href="claude-code-guide{suffix}.html#existing-code-lab">{claude}</a>')
        chapters.append(f'''<section id="{key}">
<div class="sec-tag">{number} / 06</div><h2>{heading}</h2>
<p><strong>{e(c['lead'])}</strong></p>
<p>{e(c['body'])}</p>
<nav class="guide-featured">{"".join(demos)}</nav>
{'<p class="lesson-muted">'+e(d['hint'])+'</p>' if key=='roles' or lang!='zh' else ''}
{exercise(d) if key=='grade' else ''}
<div class="practice-insight"><b>{e(c['author'])}</b><p>{e(c['idea'])}</p></div>
<h3>{e(d['task'])}</h3><pre><code class="language-text">{e(c['prompt'])}</code></pre>
<details class="lesson-fold"><summary id="{key}-check">{e(d['pass'])}</summary><div class="lesson-fold-body"><p>{e(c['verify'])}</p></div></details>
<p><strong>{e(d['transfer'])}</strong> · {e(c['apply'])}</p>
<div class="lesson-sources"><b>{e(d['source'])}</b>{sources}</div></section>''')
    languages = ''.join(f'<button type="button" class="lang-btn" data-lang="{key}" aria-label="{label}">{short}</button>'
                        for key,label,short in [('zh','中文','中'),('en','English','EN'),('ja','日本語','JA'),('ko','한국어','KO')])
    plain_links = ''.join(f'<a href="field-guide{"" if key=="zh" else "."+key}.html" hreflang="{key}" lang="{key}">{name}</a>'
                          for key,name in [('zh','中文'),('en','English'),('ja','日本語'),('ko','한국어')] if key!=lang)
    doc = f'''<!doctype html>
<html lang="{lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · {home}</title><meta name="description" content="{e(d['description'])}">
<link rel="stylesheet" href="../assets/css/site.css">
<link rel="stylesheet" href="../assets/css/reading.css">
<link rel="stylesheet" href="../assets/css/learning-guides.css">
<script src="../assets/js/i18n.js"></script></head>
<body class="learning-guide field-guide">
<header class="topbar"><button type="button" class="menu-btn" id="menuBtn" aria-label="{contents}">☰</button>
<a class="logo" href="../index{suffix}.html"><span class="mark">AI</span>{home}</a>
<div class="right"><div class="lang-switcher" role="group" aria-label="Language">{languages}</div></div></header>
<div class="progress" id="prog"></div>
<nav class="sidebar" id="sidebar" aria-label="{title}"><div class="side-filter"><input id="sideFilter" aria-label="{contents}" placeholder="{contents}"></div>
<div class="nav-group"><div class="gt">{title}</div>{''.join(links)}</div></nav>
<main class="main"><div class="wrap">
<noscript><nav class="static-contents"><div>{plain_links}</div><details><summary>{contents}</summary>{''.join(links)}</details></nav></noscript>
<div class="guide-hub hero"><h1>{title}</h1><p>{e(d['intro'])}</p></div>
{''.join(chapters)}
</div></main>
<button type="button" id="topBtn" class="top-btn" aria-label="{top}">↑</button>
<script src="../assets/js/reading.js"></script><script src="../assets/js/study.js"></script><script src="../assets/js/site.js"></script>
<script src="../assets/js/theme-toggle.js"></script><script src="../assets/js/field-guide.js"></script></body></html>
'''
    (ROOT / filename).write_text('\n'.join(x for x in doc.splitlines() if x.strip())+'\n',encoding='utf-8')
    registry = ROOT / f'assets/js/topics{suffix}.js'
    js = registry.read_text(encoding='utf-8')
    topic = dict(href=filename, title=d['title'], desc=d['description'], tag=tag,
                 keywords='Addy Osmani Simon Willison Hamel Husain Antaripa Saha Meituan Ethan Mollick TDD', sections=items)
    start, end = '  /* field-guide:start */', '  /* field-guide:end */'
    block = start + '\n  ' + json.dumps(topic,ensure_ascii=False,indent=2).replace('\n','\n  ') + ',\n' + end
    if start in js:
        js = js[:js.index(start)] + block + js[js.index(end)+len(end):]
    else:
        marker = 'const TOPICS = [\n'
        assert js.count(marker)==1
        js = js.replace(marker,marker+block+'\n')
    registry.write_text(js,encoding='utf-8')
    print(f'{lang}: {len(items)} field guide chapters')


if __name__ == '__main__':
    for locale in EDITIONS:
        build(locale)
