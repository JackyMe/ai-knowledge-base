#!/usr/bin/env python3
"""扫描 topics/*.html 以及子目录如 topics/*/*.html,把每个章节的正文文本抽成搜索索引。
分别生成 search-index.js (ZH), search-index-en.js (EN), search-index-ja.js (JA), search-index-ko.js (KO)
"""
import html
import json
import re
from pathlib import Path
import sys
sys.dont_write_bytecode = True
from shortcut_data import index_records

ROOT = Path(__file__).resolve().parent.parent
TOPICS_DIR = ROOT / "topics"
OUT_FILE_CN = ROOT / "assets" / "js" / "search-index.js"
OUT_FILE_EN = ROOT / "assets" / "js" / "search-index-en.js"
OUT_FILE_JA = ROOT / "assets" / "js" / "search-index-ja.js"
OUT_FILE_KO = ROOT / "assets" / "js" / "search-index-ko.js"

SECTION_RE = re.compile(r'<section id="([a-zA-Z0-9_-]+)">(.*?)</section>', re.S)
LOOKUP_RE = re.compile(r'<(article|details)\b[^>]*\bid="([a-zA-Z0-9_-]+)"[^>]*\bdata-search-entry[^>]*>(.*?)</\1>', re.S)
H2_RE = re.compile(r'<h2[^>]*>(.*?)</h2>', re.S)
H1_RE = re.compile(r'<h1[^>]*>(.*?)</h1>', re.S)
MAIN_RE = re.compile(r'<main[^>]*>(.*?)</main>', re.S)
TAG_RE = re.compile(r'<[^>]+>')
WS_RE = re.compile(r'\s+')

LESSON_HEADING = re.compile(r'<(?:h3|h4|summary)\b[^>]*\bid="([^"]+)"[^>]*>', re.I)


def lesson_parts(body):
    # Preserve the heading that owns each paragraph, including collapsed answers.
    headings = list(LESSON_HEADING.finditer(body))
    for index, heading in enumerate(headings):
        end = headings[index + 1].start() if index + 1 < len(headings) else len(body)
        part=body[heading.start():end]
        title=strip_tags(re.split(r'</(?:h3|h4|summary)>',part,1)[0])
        yield [heading[1],strip_tags(part),title]


def strip_tags(raw: str) -> str:
    raw = re.sub(r'<(style|script)\b[^>]*>.*?</\1>', ' ', raw, flags=re.S | re.I)
    text = TAG_RE.sub(" ", raw)
    text = html.unescape(text)
    return WS_RE.sub(" ", text).strip()

def extract_sections(html_path: Path):
    raw = html_path.read_text(encoding="utf-8")
    out = []
    for m in SECTION_RE.finditer(raw):
        sec_id, body = m.group(1), m.group(2)
        h2m = H2_RE.search(body)
        label = strip_tags(h2m.group(1)) if h2m else sec_id
        lesson = re.search(r'<div class="lesson-content">(.*?)<aside class="lesson-check">', body, re.S)
        chapter = {"id": sec_id, "label": label, "text": strip_tags(body)}
        if sec_id == 'config-reference':
            # Index each entry once. Keep the 2026-10 archive out of current field results.
            chapter['text'] = strip_tags(body.split('<div id="configGroups">',1)[0])
            chapter['parts'] = [[key,strip_tags(item),strip_tags(item.split('</code>',1)[0])] for key,item in
                                re.findall(r'<li id="([^"]+)" data-previous>(.*?)</li>',body,re.S)]
        elif lesson:
            intro = LESSON_HEADING.split(lesson[1], maxsplit=1)[0]
            chapter["text"] = strip_tags(intro)
            chapter["parts"] = list(lesson_parts(lesson[1]))
        elif '<summary id="' in body and 'data-search-entry' not in body:
            # Keep surrounding paragraphs at the chapter URL. Route a matching
            # example into its disclosure, so the text is visible on arrival.
            parts = []
            def extract_answer(match):
                parts.append([match[1],strip_tags(match[0]),strip_tags(match[0].split('</summary>',1)[0])])
                return ' '
            rest = re.sub(r'<summary id="([^"]+)">.*?</details>', extract_answer, body, flags=re.S)
            chapter['text'] = strip_tags(rest)
            chapter['parts'] = parts
        out.append(chapter)
    # Large reference chapters expose individual fields and folded schema groups.
    # Each field links to the individual reference entry.
    for match in LOOKUP_RE.finditer(raw):
        _, entry_id, body = match.groups()
        heading = re.search(r'<(?:h4|summary)[^>]*>(.*?)</(?:h4|summary)>', body, re.S)
        label = strip_tags(heading[1]) if heading else entry_id
        out.append({"id": entry_id, "label": label, "text": strip_tags(body)})
    return out

def matches_lang(filename: str, lang: str) -> bool:
    if lang == 'en':
        return filename.endswith('.en.html')
    elif lang == 'ja':
        return filename.endswith('.ja.html')
    elif lang == 'ko':
        return filename.endswith('.ko.html')
    else: # 'zh'
        return not filename.endswith('.en.html') and not filename.endswith('.ja.html') and not filename.endswith('.ko.html') and filename.endswith('.html')

def build_index(lang: str):
    entries = []
    
    # 扫描单页 topic html
    for f in sorted(TOPICS_DIR.glob("*.html")):
        if not matches_lang(f.name, lang):
            continue
            
        href = f"topics/{f.name}"
        # Keep the high-frequency finder separate from lesson prose.
        sections = index_records(lang) if f.name.startswith('shortcuts.') else extract_sections(f)
        for sec in sections:
            if not sec["text"] and not sec.get("parts"):
                continue
            entries.append({"href": href, **sec})

    # 扫描子目录 (如 topics/docker/*.html)
    for sub_html in sorted(TOPICS_DIR.glob("*/*.html")):
        if sub_html.parent.name.startswith('_'):
            continue
        if not matches_lang(sub_html.name, lang):
            continue
            
        rel_href = f"topics/{sub_html.parent.name}/{sub_html.name}"
        raw = sub_html.read_text(encoding="utf-8")
        h1m = H1_RE.search(raw)
        mainm = MAIN_RE.search(raw)
        if mainm:
            label = strip_tags(h1m.group(1)) if h1m else sub_html.stem
            body_text = strip_tags(mainm.group(1))
            entries.append({
                "href": rel_href,
                "id": "",
                "label": label,
                "text": body_text
            })

    if lang == 'en':
        out_file = OUT_FILE_EN
    elif lang == 'ja':
        out_file = OUT_FILE_JA
    elif lang == 'ko':
        out_file = OUT_FILE_KO
    else:
        out_file = OUT_FILE_CN

    js = (
        "/* 自动生成,勿手改。 */\n"
        "const CONTENT_INDEX=" + json.dumps(entries, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    out_file.write_text(js, encoding="utf-8")
    print(f"写入 {out_file.relative_to(ROOT)}:{len(entries)} 个章节条目,{out_file.stat().st_size/1024:.1f} KB")

def main():
    build_index('zh')
    build_index('en')
    build_index('ja')
    build_index('ko')

if __name__ == "__main__":
    main()
