#!/usr/bin/env python3
"""Audit the pinned Codex reference, translations and configuration examples.

Python 3.11+. Optionally compare --reference-markdown with a downloaded official
config-reference.md. Install jsonschema outside the project and use
--json-schema to additionally validate examples with the complete Draft 7 schema.
No network, credentials or model calls are made by this script.
"""
import argparse
import ast
import hashlib
import html
import json
import re
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'assets/data'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--reference-markdown', type=Path)
parser.add_argument('--json-schema', action='store_true')
args = parser.parse_args()
reference = json.loads((DATA / 'codex-config-reference-2026-10-20.json').read_text())
schema_file = DATA / 'codex-config-schema-2026-10-20.json'
schema = json.loads(schema_file.read_text())
assert hashlib.sha256(schema_file.read_bytes()).hexdigest() == reference['schema_sha256'], 'Schema snapshot hash mismatch'
entries = reference['entries']
keys = {entry['key'] for entry in entries}
assert len(entries) == len(keys) == 306
assert len(schema['properties']) == 103
assert all(entry['description_zh'].strip() for entry in entries)
if args.reference_markdown:
    raw = args.reference_markdown.read_text().split('## `requirements.toml`')[0]
    official = {ast.literal_eval(value.rstrip(',')) for value in re.findall(r'^\s*key:\s*(.+)$', raw, re.M)}
    assert keys == official, f'Public reference mismatch: missing={official - keys}, extra={keys - official}'
validator = None
if args.json_schema:
    import jsonschema
    validator = jsonschema.Draft7Validator(schema)
checked = 0
for suffix in ('', '.en', '.ja', '.ko'):
    page = ROOT / f'topics/codex-guide{suffix}.html'
    raw = page.read_text()
    if suffix:
        assert all(html.escape(key, quote=True) in raw for key in keys), f'Missing public key in {page.name}'
        assert all(f'<code>{html.escape(key)}</code>' in raw for key in schema['properties']), f'Missing schema root in {page.name}'
        index = json.loads((ROOT / f'assets/js/search-index{suffix.replace(".", "-")}.js').read_text().split('const CONTENT_INDEX=', 1)[1].removesuffix(';\n'))
        searchable = ' '.join(item['text'] for item in index if item['href'] == f'topics/codex-guide{suffix}.html')
        assert all(key in searchable for key in keys), f'Unsearchable public key in {page.name}'
        assert raw.count('class="config-field"') == 306, f'Missing field cards in {page.name}'
        assert raw.count('class="reference-group"') == 13, f'Missing field groups in {page.name}'
        sections = set(re.findall(r'<section id="([^"]+)"', raw))
        reference_ids = {'config-auth','config-provider','config-login','config-examples',
                         'config-behavior','config-reference','config-debug'}
        course = json.loads((ROOT / 'content/learning-guides/codex.json').read_text())
        required = reference_ids | {lesson['id'] for lesson in course['chapters']}
        assert required <= sections, f'Missing lessons in {page.name}: {required - sections}'
    else:
        # Chinese course now links dated reference data instead of teaching the snapshot as current.
        assert 'codex-config-reference-2026-10-20.json' in raw
        assert 'codex-config-schema-2026-10-20.json' in raw
        assert '历史对照' in raw
    for snippet in re.findall(r'<code class="language-toml">(.*?)</code>', raw, re.S):
        value = tomllib.loads(html.unescape(snippet))
        if validator:
            validator.validate(value)
        if value.get('model_provider') not in (None, 'openai', 'ollama', 'lmstudio', 'amazon-bedrock'):
            assert value['model_provider'] in value.get('model_providers', {}), 'Unresolved provider ID'
        for provider in value.get('model_providers', {}).values():
            if 'auth' in provider:
                assert not {'env_key', 'experimental_bearer_token', 'requires_openai_auth'} & provider.keys(), 'Conflicting provider auth'
        if 'default_permissions' in value:
            assert not {'sandbox_mode', 'sandbox_workspace_write'} & value.keys(), 'Mixed permission systems'
        checked += 1
for page in (ROOT / 'topics/claude-code-guide.html',):
    raw = page.read_text()
    for snippet in re.findall(r'<code class="language-json">(.*?)</code>', raw, re.S):
        json.loads(html.unescape(snippet))
    for snippet in re.findall(r'<code class="language-toml">(.*?)</code>', raw, re.S):
        value = tomllib.loads(html.unescape(snippet))
        if validator:
            validator.validate(value)
        checked += 1
print(f'PASS: 306 public paths, 103 schema roots, {len(reference["schema_paths"])} structural paths; historical translations and Chinese snapshot links; {checked} TOML examples and strict JSON')
print('Draft 7 example validation:', 'PASS' if validator else 'not requested (use --json-schema with jsonschema available)')
