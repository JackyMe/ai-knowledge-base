#!/usr/bin/env python3
"""Build the multilingual practice workbook and its home-page entries."""
import json
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'content/workshop'
SOURCES = {
    'memo': ('OpenAI', 'https://learn.chatgpt.com/use-cases/research-to-decision-memo'),
    'source': ('Google', 'https://support.google.com/gemininotebook/answer/16179559'),
    'data': ('OpenAI', 'https://help.openai.com/en/articles/9213685-extracting-insights-with-chatgpt-data-analysis'),
    'eval': ('Anthropic', 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents'),
    'chart': ('Government Analysis Function', 'https://analysisfunction.civilservice.gov.uk/policy-store/charts-a-checklist/'),
    'writing': ('Google', 'https://developers.google.com/tech-writing/one/summary'),
    'slides': ('OpenAI', 'https://learn.chatgpt.com/training/walkthroughs/create-slides-and-docs'),
    'study': ('EEF', 'https://educationendowmentfoundation.org.uk/news/eef-blog-not-another-quiz-refining-retrieval-practice'),
}
GROUP_STARTS = ['brief', 'clean', 'decision', 'study']


def read(name):
    return json.loads((DATA / (name + '.json')).read_text(encoding='utf-8'))


def prompt(text):
    return f'<pre><code class="language-text">{escape(text)}</code></pre>'


def calculator(ui):
    rows = []
    for label, total, count in [(ui['am'],10,8), (ui['pm'],40,20)]:
        rows.append(f'''<div class="metric-row"><strong>{label}</strong>
          <label>{ui['signed']}<input type="number" min="1" max="1000000" required value="{total}"></label>
          <label>{ui['present']}<input type="number" min="0" required value="{count}"></label>
          <output></output></div>''')
    return f'''<form class="calculator" data-invalid="{ui['invalid']}">
        <h3>{ui['change']}</h3>{''.join(rows)}
        <div class="comparison" aria-live="polite">
          <p>{ui['combined']} <strong></strong></p><p>{ui['average']} <strong></strong></p>
        </div>
        <p role="status"></p><button type="reset">{ui['reset']}</button>
      </form>'''


def chapter(item, group, ui, number):
    key = item['id']
    css = ' csv-input' if key in ('metrics','clean') else ''
    source, url = SOURCES[item['source']]
    answers = ''.join(
        f'<button type="button" aria-pressed="false" data-answer="{index}">{escape(answer)}</button>'
        for index, answer in enumerate(item['answers'])
    )
    download = ''
    if key == 'clean':
        download = f'<a class="download-data" href="../assets/downloads/workshop-attendance.csv" download>{ui["csv"]}</a>'
    task = item['task'] + '\n\n' + item['input']
    return f'''<section id="{key}">
      <div class="sec-tag">{group} · {number:02}</div>
      <h2>{escape(item['title'])}</h2>
      <p class="workshop-lead">{escape(item['lead'])}</p>
      <div class="sample-block{css}">
        <h3>{ui['example']}</h3><p>{ui['copy']}</p>
        {prompt(task)}{download}
      </div>
      <details class="answer-key"><summary id="{key}--solution">{ui['answer']}</summary>
        <div class="worked-result">{escape(item['result'])}</div>
        <h3>{ui['why']}</h3><p>{escape(item['why'])}</p>
        <h3>{ui['fix']}</h3>{prompt(item['repair'])}
      </details>
{calculator(ui) if key == 'metrics' else ''}
      <fieldset class="quiz" data-correct="{item['correct']}">
        <legend>{escape(item['question'])}</legend>{answers}
        <p role="status"></p><p class="explanation" hidden>{escape(item['feedback'])}</p>
      </fieldset>
      <p class="reference">{ui['method']} · <a href="{url}" target="_blank" rel="noopener">{source} ↗</a></p>
    </section>'''


def build(lang, ui, lessons):
    suffix = '' if lang == 'zh' else '.' + lang
    filename = 'topics/workshop' + suffix + '.html'
    groups, entries, sections, navigation = [], [], [], []
    group = ''
    for n, item in enumerate(lessons, 1):
        key, label = item['id'], item['title']
        entry = {'id': key, 'label': label}
        if key in GROUP_STARTS:
            group = ui['groups'][GROUP_STARTS.index(key)]
            entry['group'] = group
            groups.append((group, []))
        if key in ['clean','email','slides']:
            entry.update(quick=True, quickLabel=ui[key])
        entries.append(entry)
        sections.append(chapter(item, group, ui, n))
        groups[-1][1].append(f'<a href="#{key}"><span class="no">{n:02}</span><span>{escape(label)}</span></a>')
    for heading, links in groups:
        navigation.append(f'<div class="nav-group"><div class="gt">{heading}</div>{"".join(links)}</div>')
    languages = ''.join(f'<button type="button" class="lang-btn" data-lang="{key}" aria-label="{label}">{short}</button>'
                        for key, label, short in [('zh','中文','中'),('en','English','EN'),('ja','日本語','JA'),('ko','한국어','KO')])
    page = f'''<!doctype html>
<html lang="{lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{ui['name']} · {ui['home']}</title>
<meta name="description" content="{ui['desc']}">
<meta property="og:title" content="{ui['name']}"><meta property="og:url" content="https://jackyme.github.io/ai-knowledge-base/{filename}">
<link rel="stylesheet" href="../assets/css/site.css"><link rel="stylesheet" href="../assets/css/reading.css">
<link rel="stylesheet" href="../assets/css/learning-guides.css"><link rel="stylesheet" href="../assets/css/workshop.css">
<script src="../assets/js/i18n.js"></script></head>
<body class="learning-guide workshop" data-right="{ui['right']}" data-wrong="{ui['wrong']}">
<header class="topbar">
  <button type="button" class="menu-btn" id="menuBtn" aria-label="{ui['filter']}">☰</button>
  <a class="logo" href="../index{suffix}.html"><span class="mark">AI</span>{ui['home']}</a>
  <div class="right"><div class="lang-switcher" role="group" aria-label="Language">{languages}</div></div>
</header>
<div class="progress" id="prog"></div>
<nav class="sidebar" id="sidebar" aria-label="{ui['name']}">
  <div class="side-filter"><input id="sideFilter" aria-label="{ui['filter']}" placeholder="{ui['filter']}"></div>
  {''.join(navigation)}
</nav>
<main class="main"><div class="wrap">
  <div class="workshop-intro"><h1>{ui['name']}</h1><p>{ui['intro']}</p></div>
  {''.join(sections)}
</div></main>
<button type="button" id="topBtn" class="top-btn" aria-label="{ui['up']}">↑</button>
<script src="../assets/js/reading.js"></script><script src="../assets/js/site.js"></script>
<script src="../assets/js/theme-toggle.js"></script><script src="../assets/js/workshop.js"></script></body></html>
'''
    (ROOT / filename).write_text(page, encoding='utf-8')
    registry = ROOT / f'assets/js/topics{suffix}.js'
    text = registry.read_text()
    topic = dict(href=filename,title=ui['name'],desc=ui['desc'],tag=ui['tag'],keywords=ui['keywords'],sections=entries)
    literal = json.dumps(topic, ensure_ascii=False, indent=2)
    start = '  /* workshop:start */'
    end = '  /* workshop:end */'
    block = start + '\n  ' + literal.replace('\n','\n  ') + ',\n' + end
    if start in text:
        text = text[:text.index(start)] + block + text[text.index(end)+len(end):]
    else:
        assert 'const TOPICS = [' in text
        text = text.replace('const TOPICS = [', 'const TOPICS = [\n' + block, 1)
    registry.write_text(text,encoding='utf-8')


if __name__ == '__main__':
    chinese = read('zh')
    rows = next(row['input'] for row in chinese if row['id'] == 'clean')
    (ROOT / 'assets/downloads/workshop-attendance.csv').write_text(rows + '\n', encoding='utf-8')
    for lang, ui in read('labels').items():
        lessons = read(lang)
        assert [lesson['id'] for lesson in lessons] == [lesson['id'] for lesson in chinese]
        for item, original in zip(lessons, chinese):
            assert len(item['answers']) == 2 and item['correct'] in [0, 1]
            assert item['correct'] == original['correct'] and item['source'] == original['source']
            if item['id'] == 'clean':
                assert item['input'].strip() == rows
        build(lang, ui, lessons)
        print(lang, len(lessons), 'workshop chapters')
