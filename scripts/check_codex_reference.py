#!/usr/bin/env python3
"""Audit all localized Codex config fields and examples, with optional upstream files.

Download the official configuration reference Markdown and the pinned CLI schema
to a temporary directory. Use --reference-markdown and --release-schema to compare.
With --json-schema, jsonschema must be available. This command never does I/O
outside the repository and the named local input files, or calls any model.
"""
import argparse
import hashlib
import html
import json
import re
import sys
import tomllib
from pathlib import Path

sys.dont_write_bytecode = True
from codex_fields import COPY, DATA, GROUPS, OLD, ORIGINAL, ROOT, SPEC, anchor, official_fields


def check_versioned_inputs(args):
    archive_schema = ROOT/'assets/data/codex-config-schema-2026-10-20.json'
    assert hashlib.sha256(archive_schema.read_bytes()).hexdigest() == OLD['schema_sha256']
    assert len(ORIGINAL) == len(OLD['entries']) == 306
    assert len(json.loads(archive_schema.read_text())['properties']) == 103
    assert len(OLD['schema_paths']) == 996
    assert {v['id'] for v in FIELDS.values()} | set(SPEC['historical'].values()) == set(range(1,len(FIELDS)+len(SPEC['historical'])+1))
    assert set(SPEC['historical']) == ORIGINAL - FIELDS.keys()
    assert all((v['id']<=306) == (k in ORIGINAL) for k,v in FIELDS.items())
    if args.reference_markdown:
        current = official_fields(args.reference_markdown.read_text(encoding='utf-8'))
        saved = {key:entry['type'] for key,entry in FIELDS.items()}
        assert current == saved, (f'New: {current.keys()-saved.keys()}, absent: {saved.keys()-current.keys()}, '
                                  f'changed types: {[k for k in saved.keys() & current.keys() if saved[k]!=current[k]]}')
    validator = None
    if args.release_schema:
        payload = args.release_schema.read_bytes()
        assert hashlib.sha256(payload).hexdigest()==SPEC['schema_sha256'], 'Wrong schema for CLI '+SPEC['version']
        schema=json.loads(payload)
        assert sorted(schema['properties'])==sorted(SPEC['schema_roots'])
        if args.json_schema:
            from jsonschema import Draft7Validator
            Draft7Validator.check_schema(schema)
            validator=Draft7Validator(schema)
    elif args.json_schema:
        raise SystemExit('Use --release-schema with the pinned schema from '+SPEC['schema_url'])
    return validator


def check_edition(lang):
    suffix='' if lang=='zh' else '.'+lang
    filename='codex-guide'+suffix+'.html'
    values=json.loads((DATA/f'codex-fields-{lang}.json').read_text())
    assert list(values)==list(FIELDS) and all(v.strip() for v in values.values()), lang
    raw=(ROOT/'topics'/filename).read_text()
    sections = set(re.findall(r'<section id="([^"]+)"', raw))
    course = json.loads((DATA/'codex.json').read_text())
    required={lesson['id'] for lesson in course['chapters']}
    assert required <= sections, f'Missing lessons in {filename}: {required - sections}'
    if suffix:
        assert {'config-login','config-behavior'}<=sections
    else:
        assert 'codex-config-schema-2026-10-20.json' in raw and '历史对照' in raw
    index=(ROOT/f'assets/js/search-index{suffix.replace(".","-")}.js').read_text()
    records=json.loads(index.split('const CONTENT_INDEX=',1)[1].removesuffix(';\n'))
    entries={e['id']:e for e in records if e['href']=='topics/'+filename}
    for key in FIELDS:
        entry=entries[anchor(key)]
        assert entry['label']==key and values[key] in entry['text'], (lang,key)
    assert not any(key.startswith('schema-paths-') for key in entries)
    sources=(raw,(ROOT/f'read/codex-config-reference{suffix}.html').read_text())
    for document in sources:
        assert document.count('class="config-field"')==len(FIELDS)
        assert document.count('class="reference-group"')==len(GROUPS)
        assert document.count('id="schema-paths-')==27
        assert document.count('src="../assets/js/codex-fields.js"')==1
        assert document.count('href="../assets/css/codex-fields.css"')==1
        cards=dict(re.findall(r'<article class="config-field" id="([^"]+)" data-search-entry>(.*?)</article>',document,re.S))
        for key,entry in FIELDS.items():
            text=cards[anchor(key)]
            assert all(html.escape(value) in text for value in (key,entry['type'],values[key])), (lang,key)
        for key,number in SPEC['historical'].items():
            assert f'id="config-field-{number:03}" data-previous><code>{html.escape(key)}</code>' in document
        assert all(f'<code>{html.escape(k)}</code>' in document for k in SPEC['schema_roots'])
    return raw


def check_examples(raw,validator):
    checked=0
    for snippet in re.findall(r'<code class="language-json">(.*?)</code>',raw,re.S):
        json.loads(html.unescape(snippet))
    for snippet in re.findall(r'<code class="language-toml">(.*?)</code>',raw,re.S):
        value=tomllib.loads(html.unescape(snippet))
        if validator:
            validator.validate(value)
        if value.get('model_provider') not in (None,'openai','ollama','lmstudio','amazon-bedrock','gcp'):
            assert value['model_provider'] in value.get('model_providers', {}), 'Unresolved provider ID'
        for provider in value.get('model_providers', {}).values():
            if 'auth' in provider:
                assert not {'env_key','experimental_bearer_token','requires_openai_auth'} & provider.keys(), 'Conflicting auth'
        if 'default_permissions' in value:
            assert not {'sandbox_mode','sandbox_workspace_write'} & value.keys(), 'Mixed permission systems'
        assert not {'profiles','profile'} & value.keys(), 'Use a separate profile file'
        checked+=1
    return checked


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reference-markdown', type=Path)
    parser.add_argument('--release-schema', type=Path)
    parser.add_argument('--json-schema',action='store_true')
    FIELDS=SPEC['fields']
    args=parser.parse_args()
    validator=check_versioned_inputs(args)
    samples=0
    for lang in COPY:
        raw=check_edition(lang)
        samples+=check_examples(raw,validator)
        lang_suffix='' if lang=='zh' else '.'+lang
        samples+=check_examples((ROOT/f'topics/claude-code-guide{lang_suffix}.html').read_text(),validator)
    print(f'PASS: {len(FIELDS)} public fields × {len(COPY)} languages, {len(SPEC["schema_roots"])} CLI {SPEC["version"]} schema roots, '
          f'{len(FIELDS.keys()-ORIGINAL)} additions, {len(SPEC["historical"])} historical keys, 306 legacy anchors, '
          f'{samples} TOML examples and strict JSON')
    print('Pinned release validation:', 'PASS' if validator else 'optional, see --help')
