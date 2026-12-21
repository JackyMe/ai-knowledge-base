#!/usr/bin/env python3
"""Validate registered chapters, learning paths, localized URLs and document outlines.
Run from any directory: python3 scripts/check_content_structure.py (requires Node).
"""
import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent

class Outline(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids = set()
        self.duplicates = []
        self.sections = set()
        self.links = []
        self.in_header = False
        self.sidebar_targets = []
        self.sidebar_tag = ''
        self.tables = []
        self.table_errors = []
        self.header_errors = []
        self.feed(text)
        if self.in_header:
            self.header_errors.append('unclosed header')

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        # A visually plausible table can have one row per cell. Such tables
        # cannot be associated with column labels in the mobile reader.
        if tag == 'table':
            self.tables.append({'rows': [], 'spans': False})
        elif self.tables and tag == 'tr':
            self.tables[-1]['rows'].append([self.getpos()[0], 0])
        elif self.tables and tag in ('th', 'td'):
            table = self.tables[-1]
            if table['rows']:
                table['rows'][-1][1] += 1
            if any(attrs.get(span, '1') != '1' for span in ('colspan','rowspan')):
                table['spans'] = True
        if tag == 'header':
            self.in_header = True
        elif self.in_header and (tag in {'main', 'section'} or 'sidebar' in attrs.get('class', '').split()):
            self.header_errors.append('reading content nested inside header')
        if 'sidebar' in attrs.get('class','').split():
            self.sidebar_tag = tag
        if tag == 'a' and attrs.get('href','').startswith('#') and self.sidebar_tag:
            self.sidebar_targets.append(attrs['href'][1:])
        if tag == 'a' and attrs.get('href'):
            self.links.append(attrs['href'])
        value = attrs.get('id')
        if value:
            if value in self.ids:
                self.duplicates.append(value)
            self.ids.add(value)
            if tag == 'section':
                self.sections.add(value)

    def handle_endtag(self, tag):
        if tag == self.sidebar_tag:
            self.sidebar_tag = ''
        if tag == 'table' and self.tables:
            table = self.tables.pop()
            if not table['spans'] and table['rows']:
                width = table['rows'][0][1]
                for line, size in table['rows'][1:]:
                    if size != width:
                        self.table_errors.append(f'line {line}: table expected {width} cells, found {size}')
                        break
        if tag == 'header':
            self.in_header = False

cache = {}
def outline(href):
    if href not in cache:
        cache[href] = Outline((ROOT / href).read_text())
    return cache[href]

def check_link(href, errors, context, lang):
    url = urlsplit(href)
    if url.scheme or url.netloc:
        return
    if not (ROOT / url.path).is_file():
        errors.append(f'{context}: missing file {href}')
        return
    suffix = re.search(r'\.(en|ja|ko)\.html$', url.path)
    actual = suffix[1] if suffix else 'zh'
    if actual != lang:
        errors.append(f'{context}: language mismatch {href}')
    if url.fragment and unquote(url.fragment) not in outline(url.path).ids:
        errors.append(f'{context}: missing anchor {href}')

errors = []
for lang in ('zh', 'en', 'ja', 'ko'):
    suffix = '' if lang == 'zh' else '.' + lang
    filename = ROOT / f'assets/js/topics{suffix}.js'
    code = "const fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(process.argv[1],'utf8')+';this.registry={TOPICS,PATHS};',c);process.stdout.write(JSON.stringify(c.registry));"
    registry = json.loads(subprocess.check_output(['node', '-e', code, str(filename)], text=True))
    count = 0
    for topic in registry['TOPICS']:
        href = topic['href']
        check_link(href, errors, topic['title'], lang)
        seen = set()
        for chapter in topic['sections']:
            target = chapter.get('href', href) + ('#' + chapter['id'] if chapter['id'] else '')
            if target in seen:
                errors.append(f'{href}: duplicate chapter destination {target}')
            seen.add(target)
            check_link(target, errors, chapter['label'], lang)
            count += 1
        doc = outline(href)
        registered = {s['id'] for s in topic['sections']}
        for section in doc.sections - registered:
            errors.append(f'{href}: unregistered chapter #{section}')
        if doc.sections:
            for anchor in doc.sections - set(doc.sidebar_targets):
                errors.append(f'{href}: #{anchor} missing from reader sidebar')
            if len(set(doc.sidebar_targets)) != len(doc.sidebar_targets):
                errors.append(f'{href}: repeated sidebar destinations')
        for duplicate in doc.duplicates:
            errors.append(f'{href}: duplicate ID #{duplicate}')
    route_map = {r['id']: [step['href'].replace(suffix+'.html','.html') for step in r['steps']] for r in registry['PATHS']}
    if len(route_map) != len(registry['PATHS']):
        errors.append(f'{lang}: duplicate path ID')
    if lang == 'zh':
        source_paths = route_map
    elif route_map != source_paths:
        errors.append(f'{lang}: project steps are out of sync with the Chinese edition')
    for route in registry['PATHS']:
        if not route['steps'] or len(set(route_map[route['id']])) != len(route['steps']):
            errors.append(f"{lang}: empty or repeated steps for {route['title']}")
        for step in route['steps']:
            check_link(step['href'], errors, route['title'], lang)
    print(f'{lang}: {len(registry["TOPICS"])} topics, {count} chapter destinations, {len(registry["PATHS"])} learning paths')
# Check every local fragment in active HTML, including unregistered cross-topic links.
for file in ROOT.rglob('*.html'):
    if '_backup' in file.parts or 'node_modules' in file.parts or any(part.startswith('.') for part in file.relative_to(ROOT).parts):
        continue
    relative = str(file.relative_to(ROOT))
    doc = outline(relative)
    for issue in set(doc.header_errors + doc.table_errors):
        errors.append(f'{relative}: {issue}')
    for href in doc.links:
        url = urlsplit(href)
        if url.scheme or url.netloc or not url.fragment:
            continue
        target = (file.parent / unquote(url.path)).resolve() if url.path else file
        if target.is_file() and target.suffix == '.html' and target.is_relative_to(ROOT):
            if unquote(url.fragment) not in outline(str(target.relative_to(ROOT))).ids:
                errors.append(f'{relative}: missing linked fragment {href}')
if errors:
    print('\n'.join(errors))
    raise SystemExit(1)
print('PASS: chapter destinations, document coverage, unique IDs and localized learning paths')
