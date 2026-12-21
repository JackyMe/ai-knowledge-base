"""Four localized config.toml field lists, with permanent anchors and dated migrations."""
import ast
import json
import re
from html import escape as esc
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'content/learning-guides'
SPEC = json.loads((DATA / 'codex-fields.json').read_text(encoding='utf-8'))
COPY = json.loads((DATA / 'codex-field-ui.json').read_text(encoding='utf-8'))
ARCHIVE = 'codex-config-reference-2026-10-20.json'
OLD = json.loads((ROOT / 'assets/data' / ARCHIVE).read_text(encoding='utf-8'))
ORIGINAL = {item['key'] for item in OLD['entries']}
GROUPS = 'model provider approval permissions mcp apps skills memories features shell ui browser telemetry'.split()
RELATED = {
    'features.rollout_budget.reminder_interval_tokens':'features.rollout_budget.reminder_at_remaining_tokens',
    'mcp_servers.<id>.experimental_environment':'mcp_servers.<id>.environment_id',
    'tools.view_image':'features.view_image',
}
QUICK = ['model_provider','approval_policy','model_providers.<id>.env_key','tui.max_conversation_width']
ASSETS = ('<link rel="stylesheet" href="../assets/css/codex-fields.css">',
          '<script src="../assets/js/codex-fields.js"></script>')


def official_fields(markdown):
    """Read names and types from the config.toml table only. Never execute fetched code."""
    body = markdown.split('## `config.toml`', 1)[1].split('## `requirements.toml`', 1)[0]
    pairs = re.findall(r'^\s*key:\s*([^\n]+),\s*type:\s*([^\n]+),', body, re.M)
    fields = {ast.literal_eval(k): ast.literal_eval(t) for k,t in pairs}
    if not fields or len(fields) != len(pairs) or len(fields) != len(re.findall(r'^\s*key:',body,re.M)):
        raise ValueError('The config.toml table format changed. Review the upstream reference.')
    return fields


def anchor(key):
    return f'config-field-{SPEC["fields"][key]["id"]:03}'


def old_paths(ui):
    # Keep the original 27 deep links. Historical data never enters current lookup results.
    paths = OLD['schema_paths']
    blocks = []
    for start in range(0,len(paths),38):
        group = paths[start:start+38]
        rows = []
        for item in group:
            default = item['default']
            value = '—' if default == '<not-declared>' else json.dumps(default, ensure_ascii=False)
            line = ' · '.join((item['type'], value, ', '.join(item['required']) or '—'))
            rows.append(f'<dt><code>{esc(item["path"])}</code></dt><dd>{esc(line)}</dd>')
        title = esc(group[0]['path']+' … '+group[-1]['path'])
        blocks.append(f'<details id="schema-paths-{1+start//38}"><summary>{title}</summary><dl>{"".join(rows)}</dl></details>')
    return (f'<details class="field-notes old-paths"><summary>{esc(ui["history"])}</summary>'
            f'<p>{esc(ui["oldnote"])}</p><a href="../assets/data/{ARCHIVE}" download>{esc(ui["download"])}</a>'
            + ''.join(blocks) + '</details>')


def render(lang):
    ui = COPY[lang]
    words = json.loads((DATA / f'codex-fields-{lang}.json').read_text(encoding='utf-8'))
    fields, older = SPEC['fields'], SPEC['historical']
    if list(fields) != list(words) or not all(text.strip() for text in words.values()):
        raise ValueError(f'{lang} descriptions are missing or out of order')
    if set(older) != ORIGINAL - fields.keys() or {v['group'] for v in fields.values()} != set(GROUPS):
        raise ValueError('Mismatched field groups or invalid historical keys')
    fresh = fields.keys() - ORIGINAL
    ids = [v['id'] for v in fields.values()]+list(older.values())
    assert len(ids)==len(set(ids))
    groups = []
    for slug, label in zip(GROUPS,ui['groups'],strict=True):
        items = []
        for key,field in fields.items():
            if field['group'] != slug:
                continue
            fr = anchor(key)
            mark = f'<small>{esc(ui["new"])}</small>' if key in fresh else ''
            items.append(
                f'<article class="config-field" id="{fr}" data-search-entry>'
                f'<h4><a href="#{fr}"><code>{esc(key)}</code></a></h4>'
                f'<p>{esc(words[key])}</p><div class="field-type">{mark}'
                f'<span>{esc(ui["type"])}</span> <code>{esc(field["type"])}</code></div></article>')
        groups.append(f'<details class="reference-group" id="reference-{slug}"><summary><span>{esc(label)}</span>'
                      f'<span class="group-count">{len(items)}</span></summary>\n'+'\n'.join(items)+'</details>')
    missing = []
    for key,number in older.items():
        compare = RELATED.get(key)
        link = f' · <a href="#{anchor(compare)}"><code>{esc(compare)}</code></a>' if compare else ''
        missing.append(f'<li id="config-field-{number:03}" data-previous><code>{esc(key)}</code>{link}</li>')
    shortcuts = ''.join(f'<a href="#{anchor(key)}">{esc(label)}</a>' for key,label in zip(QUICK,ui['quick'],strict=True))
    total = esc(ui['total'].format(n=len(fields),g=len(groups)))
    delta = esc(ui['compare'].format(plus=len(fresh),minus=len(older)))
    roots = ' '.join(f'<code>{esc(key)}</code>' for key in SPEC['schema_roots'])
    schema_link = SPEC['schema_url'].replace('raw.githubusercontent.com/openai/codex/', 'github.com/openai/codex/blob/')
    sources = '' if lang=='zh' else (
        f'<p class="src"><a href="{SPEC["docs"]}">{esc(ui["docs"])}</a> · '
        f'<a href="https://learn.chatgpt.com/docs/config-file/config-advanced">{esc(ui["advanced"])}</a> · '
        f'<a href="https://learn.chatgpt.com/docs/auth">{esc(ui["auth"])}</a> · '
        f'<a href="{schema_link}">{esc(ui["schema"])}</a></p>')
    return f'''<div class="field-directory">
<div class="field-filter" hidden>
<label for="configSearch">{esc(ui["label"])}</label>
<div class="filter-line"><input type="search" id="configSearch" autocomplete="off" spellcheck="false" aria-controls="configGroups" aria-describedby="configCount" placeholder="{esc(ui["placeholder"])}"><button type="button" id="configClear">{esc(ui["clear"])}</button></div>
<div class="field-filters"><button type="button" data-new aria-pressed="false">{esc(ui["new"])} · {len(fresh)}</button><a href="#config-retired">{esc(ui["removed"])} · {len(older)}</a></div>
</div>
<p id="configCount" role="status" data-empty="{esc(ui["none"])}">{total} · {SPEC["reviewed"]}</p>
<nav class="field-shortcuts" aria-label="{esc(ui["label"])}">{shortcuts}</nav>
<details class="field-notes" id="config-try"><summary>{esc(ui["example"])}</summary>
<p>{esc(ui["prepare"])}</p>
<pre><code class="language-toml">[tui]
max_conversation_width = 96
collapse_turn_details = true</code></pre>
<pre><code class="language-shell">codex --profile reader --strict-config</code></pre>
<p>{esc(ui["run"])}</p><p>{esc(ui["tested"])}</p></details>
<div id="configGroups">{chr(10).join(groups)}</div>
<p class="field-hint">{esc(ui["reading"])}</p>
<details id="config-retired" class="field-notes"><summary>{esc(ui["changes"])}</summary>
<p>{delta}</p><p>{esc(ui["legacy"])}</p><ul>{"".join(missing)}</ul></details>
<details id="schema-roots" class="field-notes"><summary>{esc(ui["roots"].format(version=SPEC["version"]))}</summary>
<p>{esc(ui["rootnote"])}</p><a href="{schema_link}">{esc(ui["schema"])}</a><div class="field-roots">{roots}</div></details>
{old_paths(ui)}
{sources}</div>'''


def publish_locales():
    for lang in ('en','ja','ko'):
        path=ROOT/f'topics/codex-guide.{lang}.html'
        page=path.read_text(encoding='utf-8')
        chapter=re.search(r'(<section id="config-reference">.*?</h2>).*?(?=</section>)',page,re.S)
        if not chapter:
            raise ValueError(path)
        page=page[:chapter.end(1)]+'\n'+render(lang)+'\n'+page[chapter.end():]
        for asset,close in zip(ASSETS,('</head>','</body>')):
            if asset not in page:
                page=page.replace(close,asset+close,1)
        path.write_text(page,encoding='utf-8')
