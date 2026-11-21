#!/usr/bin/env python3
"""Validate lesson contracts, typed examples, sources and monitor failure semantics."""
import html,importlib.util,json,re,tomllib,sys
sys.dont_write_bytecode=True
from pathlib import Path
R=Path(__file__).resolve().parent.parent
D=R/'content/learning-guides'
sources=json.loads((D/'sources.json').read_text());count=0
for slug in ('codex','claude-code'):
 data=json.loads((D/(slug+'.json')).read_text());seen=set()
 for lesson in data['chapters']:
  for key in ('id','title','group','level','outcome','body','check','kind'):assert lesson[key].strip(),(slug,key)
  assert lesson['id'] not in seen;seen.add(lesson['id']);assert all(s in sources for s in lesson['sources'])
  for lang,snippet in re.findall(r'<code class="language-(json|toml)">(.*?)</code>',lesson['body'],re.S):
   (json.loads if lang=='json' else tomllib.loads)(html.unescape(snippet))
  count+=1
 for lesson in data['chapters']:
  for alias in lesson.get('aliases',[]):assert alias not in seen,(slug,alias);seen.add(alias)
 for target in ('setup','account-switch','troubleshooting','community-practice','design-workflow','pencil-workflow','whats-new'):assert target in seen
spec=importlib.util.spec_from_file_location('source_checker',R/'scripts/check-guide-sources.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
# A fetch failure must not become "unchanged", even if a previous hash exists.
baseline={'official':{'sha256':'old'}}
assert m.compare({'id':'official','error':'403 Forbidden'},baseline)=='unavailable'
assert m.compare({'id':'official','sha256':'new'},baseline)=='changed'
assert m.compare({'id':'official','sha256':'old'},baseline)=='unchanged'
assert m.compare({'id':'new-source','sha256':'new'},baseline)=='unreviewed'
assert m.normalized('<main>Article<script>nonce=123</script></main>','text/html')==m.normalized('<nav>new navigation</nav><main>Article<script>nonce=456</script></main>','text/html')
assert baseline=={'official':{'sha256':'old'}}
print(f'PASS: {count} lesson contracts, source references, aliases, JSON/TOML syntax; monitor distinguishes unavailable, unreviewed, changed and unchanged')
