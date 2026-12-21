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


def calculator(ui, stats, note):
    # The static answer comes from the same cleaned rows as the table above.
    # Enable editing only once the browser has registered the input handlers.
    rows = []
    for label, (total, count) in zip((ui['am'], ui['pm']), stats, strict=True):
        rows.append(f'''<div class="metric-row" role="group" aria-label="{label}"><strong>{label}</strong>
          <label>{ui['signed']}<input type="number" disabled min="1" max="1000000" required value="{total}"></label>
          <label>{ui['present']}<input type="number" disabled min="0" required value="{count}"></label>
          <output>{count / total:.0%}</output></div>''')
    signed = sum(n for n, k in stats)
    present = sum(k for n, k in stats)
    mean = sum(k / n for n, k in stats) / len(stats)
    rates = ' + '.join(f'{k} ÷ {n}' for n, k in stats)
    return f'''<form class="calculator" data-invalid="{ui['invalid']}">
        <div class="live-inputs" hidden><h3>{ui['change']}</h3>{''.join(rows)}</div>
        <div class="comparison" aria-live="polite">
          <p>{ui['combined']} <strong>{present / signed:.0%}</strong><small>{present} ÷ {signed}</small></p>
          <p>{ui['average']} <strong>{mean:.0%}</strong><small>({rates}) ÷ {len(stats)}</small></p>
        </div>
        <p role="status"></p>
        <div class="live-reset" hidden><button type="reset" disabled>{ui['reset']}</button>
          <p class="project-note">{escape(note)}</p></div>
      </form>'''


def scroll_table(table, description):
    return f'<div class="table-scroll" role="region" tabindex="0" aria-label="{escape(description)}">{table}</div>'


DOWNLOADS = ROOT / 'assets/downloads'
COLUMNS = ('slot', 'id', 'updated', 'status', 'attended')


def attendance():
    """Synthetic snapshots in one day, with one exact duplicate and two updates."""
    raw = []
    for slot, prefix, hour, size, count in [('AM','A',9,10,8), ('PM','P',14,40,20)]:
        for index in range(1, size + 1):
            checked = index <= count and (slot, index) != ('AM', 1)
            raw.append((slot, f'{prefix}{index:02}', f'{hour:02}:{index:02}',
                        'active', 'yes' if checked else 'no'))
    raw.extend([
        raw[-1],
        ('AM', 'A01', '09:45', 'active', 'yes'),
        ('PM', 'P41', '13:00', 'active', 'no'),
        ('PM', 'P41', '13:20', 'cancelled', 'no'),
    ])
    return raw


def prepare_data():
    rows = attendance()
    unique = list(dict.fromkeys(rows))
    latest = {}
    for row in unique:
        key = row[:2]
        if key in latest and row[2] == latest[key][2]:
            raise ValueError(f'Conflicting updates: {key}')
        if key not in latest or row[2] > latest[key][2]:
            latest[key] = row
    clean = [row for row in latest.values() if row[3] == 'active']
    assert all(row[4] in ('yes','no') for row in clean)
    stats = []
    for slot in ['AM','PM']:
        selected = [row for row in clean if row[0] == slot]
        stats.append((len(selected), sum(row[4] == 'yes' for row in selected)))
    counts = [len(rows), len(unique), len(latest), len(clean)]
    assert counts == [54,53,51,50] and stats == [(10,8),(40,20)]
    assert len({row[1] for row in clean}) == len(clean)
    for filename, data in [('raw', rows),('clean', clean)]:
        lines = [','.join(row) for row in [COLUMNS, *data]]
        (DOWNLOADS / f'workshop-{filename}.csv').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    # Each row is visible until its removal step; row numbers always refer to raw data.
    indices = {row: n for n, row in reversed(list(enumerate(rows, 1)))}
    changes = []
    for n, row in enumerate(rows, 1):
        if indices[row] != n:
            remove_at = 1
        elif latest[row[:2]] != row:
            remove_at = 2
        elif row[3] == 'cancelled':
            remove_at = 3
        else:
            remove_at = 4
        changes.append((n, row, remove_at))
    return counts, stats, changes


def project_download(file, label):
    return f'<a href="../assets/downloads/workshop-{file}" download>{escape(label)} ↓</a>'


def project_sections(lang, lessons, ui, data, labels):
    counts, stats, changes = data
    entries = {lesson['id']:lesson for lesson in lessons}
    slots = [ui['am'],ui['pm']]
    raw = project_download('raw.csv', labels['raw'])
    clean = project_download('clean.csv', labels['final'])
    report = project_download(f'report-{lang}.md', labels['report'])
    highlight_ids = {'A01','P40','P41'}
    steps = []
    for n, (count, name) in enumerate(zip(counts, labels['stages'])):
        steps.append(f'''<label><input type="radio" name="clean-step" value="{n}"{' checked' if not n else ''}>
               <span><strong>{count}</strong>{escape(name)}</span></label>''')
    reasons = ''.join(
        f'<p data-reason="{n}"><b>{count} · {escape(name)}</b> {escape(note)}</p>'
        for n, (count, name, note) in enumerate(zip(counts, labels['stages'], labels['reasons'], strict=True))
    )
    header = '<thead><tr><th>#</th>'+''.join(f'<th>{key}</th>' for key in COLUMNS)+'</tr></thead>'
    def show_rows(records):
        return ''.join(f'<tr data-until="{step}"><td>{i}</td>' +
                       ''.join(f'<td>{value}</td>' for value in row) + '</tr>'
                       for i, row, step in records)
    samples = [record for record in changes if record[1][1] in highlight_ids]
    audit_table = f'''<table class="audit-rows">{header}<tbody>{show_rows(changes)}</tbody></table>'''
    sample_table = f'<table class="audit-rows"><caption>A01 · P40 · P41</caption>{header}<tbody>{show_rows(samples)}</tbody></table>'
    clean_block = f'''<article class="project-dataset">
        <h3>{escape(labels['title'])}</h3>
        <p data-interactive="{escape(labels['goal'])}">{escape(ui['staticGoal'])}</p>
        <div class="project-files">{raw}{clean}</div>
        <fieldset class="project-steps" hidden disabled><legend>{escape(labels['select'])}</legend>
          {''.join(steps)}
        </fieldset>
        <div class="step-evidence" role="status">{reasons}</div>
        {scroll_table(sample_table, 'A01 · P40 · P41')}
        <details class="all-records"><summary><span data-interactive="{escape(labels['preview'])}">{escape(labels['stages'][0])}</span> <output>{counts[0]}</output></summary>
          {scroll_table(audit_table, labels['title'])}
        </details>
        <details class="recalculate"><summary>{escape(labels['recalculate'])}</summary>
          <p>{escape(labels['compare'])}</p>
          <p class="project-instruction">{escape(labels['assignment'])}</p>
        </details>
        <p class="reference"><a href="https://datacarpentry.github.io/spreadsheet-ecology-lesson/" target="_blank" rel="noopener">Data Carpentry · Spreadsheets ↗</a></p>
      </article>'''

    total = sum(n for n, _ in stats)
    present = sum(k for _, k in stats)
    table_header = [labels['session'], ui['signed'], ui['present'], labels['rate']]
    summary = [[name, str(n), str(k), f'{k/n:.0%}'] for name,(n,k) in zip(slots, stats)]
    summary.append([labels['all_rows'], str(total), str(present), f'{present/total:.0%}'])
    head = ''.join(f'<th>{escape(value)}</th>' for value in table_header)
    body = ''.join('<tr>'+''.join(f'<td>{escape(value)}</td>' for value in row)+'</tr>' for row in summary)
    summary_table = f'<table class="tbl project-totals"><caption>{escape(labels["summary"])}</caption><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>'
    chart_modes, charts = [], []
    for key, maximum in [('counts',max(k for _, k in stats)), ('rates',100)]:
        is_count = key == 'counts'
        chart_modes.append(f'''<label><input type="radio" disabled name="chart-mode" value="{key}"{' checked' if is_count else ''}>
            <span>{escape(labels[key])}</span></label>''')
        bars = []
        for slot, (n,k) in zip(slots, stats):
            value = k if is_count else round(k/n*100)
            value_label = str(value) if is_count else f'{value}%'
            bars.append(f'''<div class="attendance-bar">
              <div><b>{escape(slot)}</b><small>{escape(ui["signed"])} {n}</small></div>
              <span aria-hidden="true"><i style="width:{100*value/maximum:.1f}%"></i></span>
              <strong>{value_label}</strong></div>''')
        note = labels['count_note' if is_count else 'rate_note']
        charts.append(f'''<div data-chart="{key}">
            <h4>{escape(labels[key])}</h4>
            {''.join(bars)}<p class="chart-insight">{escape(note)}</p>
          </div>''')
    chart = f'''<figure class="project-chart">
        <figcaption data-interactive="{escape(labels['figure'])}">{escape(ui['staticChart'])}</figcaption>
        <div class="chart-switch" role="group" aria-label="{escape(ui['staticChart'])}" hidden>{''.join(chart_modes)}</div>
        <div aria-live="polite">{''.join(charts)}</div>
      </figure>'''
    slides = entries['slides']['result'].split('\n\n')
    assert len(slides) == len(labels['slides']) == 3
    slide_items = ''.join(f'<li><strong>{escape(title)}</strong><p>{escape(slide.split(chr(10),1)[1])}</p></li>'
                          for title,slide in zip(labels['slides'],slides))
    summary_md = [' | '.join(table_header), ' | '.join('---' for _ in table_header)]
    summary_md.extend(' | '.join(row) for row in summary)
    report_md = [
        '# '+labels['template'], labels['proposal'], ' → '.join(f'{step} ({n})' for step,n in zip(labels['stages'],counts)),
        '## '+labels['signs'][0], '\n'.join(summary_md), entries['metrics']['result'],
        '## '+labels['signs'][1], entries['feedback']['input'], entries['feedback']['result'],
        '## '+labels['copycards'], '\n\n---\n\n'.join(slides),
        '## '+labels['appendix'], entries['decision']['input'], entries['decision']['result'],
        '## '+labels['signs'][2], entries['review']['result'],
    ]
    (DOWNLOADS/f'workshop-report-{lang}.md').write_text('\n\n'.join(report_md)+'\n',encoding='utf-8')
    return {
        'clean':clean_block,
        'metrics': scroll_table(summary_table, labels['summary']) + calculator(ui, stats, labels['exercise'])
                   + f'<p>{escape(labels["proposal"])}</p>',
        'feedback':f'<p class="project-note">{escape(labels["observations"])}</p>',
        'charts':chart,
        'slides':f'''<div class="report-sheets"><h3>{escape(labels['copycards'])}</h3>
          <ol>{slide_items}</ol><div class="project-files">{report}</div></div>''',
        'review':f'''<div class="report-delivery"><h3>{escape(labels['audit'])}</h3>
          <p>{escape(labels['observations'])}</p><div class="project-files">{report}{raw}{clean}</div></div>''',
    }


def chapter(item, group, ui, number, project):
    key = item['id']
    css = ' csv-input' if key in ('metrics','clean') else ''
    source, url = SOURCES[item['source']]
    answers = ''.join(
        f'<li>{escape(answer)}</li>' for answer in item['answers']
    )
    download = ''
    if key == 'clean':
        download = f'<a class="download-data" href="../assets/downloads/workshop-attendance.csv" download>{ui["csv"]}</a>'
    task = item['task'] + '\n\n' + item['input']
    return f'''<section id="{key}">
      <div class="sec-tag">{group} · {number:02}</div>
      <h2>{escape(item['title'])}</h2>
      <p class="workshop-lead">{escape(item['lead'])}</p>
      {project.get(key, "")}
      <div class="sample-block{css}">
        <h3>{ui['drill'] if key == 'clean' else ui['example']}</h3><p>{ui['copy']}</p>
        {prompt(task)}{download}
      </div>
      <details class="answer-key"><summary id="{key}--solution">{ui['answer']}</summary>
        <div class="worked-result">{escape(item['result'])}</div>
        <h3>{ui['why']}</h3><p>{escape(item['why'])}</p>
        <h3>{ui['fix']}</h3>{prompt(item['repair'])}
      </details>
      <fieldset class="quiz" data-correct="{item['correct']}">
        <legend>{escape(item['question'])}</legend>
        <ol class="quiz-options" type="A">{answers}</ol>
        <p role="status"></p>
        <details class="quiz-review"><summary>{escape(ui['checkQuiz'])}</summary>
          <p class="quiz-solution"><strong>{'AB'[item['correct']]} · {escape(item['answers'][item['correct']])}</strong></p>
          <p class="explanation">{escape(item['feedback'])}</p>
        </details>
      </fieldset>
      <p class="reference">{ui['method']} · <a href="{url}" target="_blank" rel="noopener">{source} ↗</a></p>
    </section>'''


def build(lang, ui, lessons, data):
    labels = read('project')[lang]
    project = project_sections(lang, lessons, ui, data, labels)
    ui = dict(ui, csv=labels['small'], drill=labels['drill'])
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
        sections.append(chapter(item, group, ui, n, project))
        groups[-1][1].append(f'<a href="#{key}"><span class="no">{n:02}</span><span>{escape(label)}</span></a>')
    for heading, links in groups:
        navigation.append(f'<div class="nav-group"><div class="gt">{heading}</div>{"".join(links)}</div>')
    languages = ''.join(f'<button type="button" class="lang-btn" data-lang="{key}" aria-label="{label}">{short}</button>'
                        for key, label, short in [('zh','中文','中'),('en','English','EN'),('ja','日本語','JA'),('ko','한국어','KO')])
    text_links = ''.join(
        f'<a href="workshop{"" if key=="zh" else "."+key}.html" hreflang="{key}" lang="{key}">{name}</a>'
        for key, name in [('zh','中文'), ('en','English'), ('ja','日本語'), ('ko','한국어')] if key != lang
    )
    chapter_links = ''.join(f'<a href="#{item["id"]}">{escape(item["title"])}</a>' for item in lessons)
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
  <noscript><nav class="workshop-static" aria-label="{ui['contents']}">
    <div>{text_links}</div><details><summary>{ui['contents']}</summary>{chapter_links}</details>
  </nav></noscript>
  <div class="workshop-intro"><h1>{ui['name']}</h1><p>{ui['intro']}</p></div>
  {''.join(sections)}
</div></main>
<button type="button" id="topBtn" class="top-btn" aria-label="{ui['up']}">↑</button>
<script src="../assets/js/reading.js"></script><script src="../assets/js/study.js"></script><script src="../assets/js/site.js"></script>
<script src="../assets/js/theme-toggle.js"></script><script src="../assets/js/workshop.js"></script></body></html>
'''
    page = '\n'.join(line.rstrip() for line in page.splitlines()) + '\n'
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
    DOWNLOADS.mkdir(exist_ok=True)
    data = prepare_data()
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
        build(lang, ui, lessons, data)
        print(lang, len(lessons), 'workshop chapters')
