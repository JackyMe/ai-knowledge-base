#!/usr/bin/env python3
"""Validate lesson contracts, typed examples, sources and monitor failure semantics."""
import datetime,html,importlib.util,json,re,tomllib,sys
sys.dont_write_bytecode=True
from pathlib import Path
R=Path(__file__).resolve().parent.parent
D=R/'content/learning-guides'
sources=json.loads((D/'sources.json').read_text());count=0
assert len({v['url'] for v in sources.values()}) == len(sources)
for source in sources.values():
 assert source['url'].startswith('https://')
 if 'review_by' in source:datetime.date.fromisoformat(source['review_by'])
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
 if slug=='codex':assert {'skydive','dots','skydrive'}<=seen
 for target in ('setup','account-switch','troubleshooting','community-practice','design-workflow','pencil-workflow','whats-new'):assert target in seen
spec=importlib.util.spec_from_file_location('source_checker',R/'scripts/check-guide-sources.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
# A fetch failure must not become "unchanged", even if a previous hash exists.
baseline={'official':{'sha256':'old'}}
assert m.compare({'id':'official','error':'403 Forbidden'},baseline)=='unavailable'
assert m.compare({'id':'official','sha256':'new'},baseline)=='changed'
assert m.compare({'id':'official','sha256':'old'},baseline)=='unchanged'
assert m.compare({'id':'new-source','sha256':'new'},baseline)=='unreviewed'
assert m.normalized('<main>Article<script>nonce=123</script></main>','text/html')==m.normalized('<nav>new navigation</nav><main>Article<script>nonce=456</script></main>','text/html')
sample={'docDetailData':{'storeData':{'data':{'content':'<p>Checking a real paragraph.</p>'}}}}
assert m.normalized('<script>window.__ICE_PAGE_PROPS__='+json.dumps(sample)+';</script>','text/html')=='Checking a real paragraph.'
assert m.normalized('<script>window.__ICE_PAGE_PROPS__=bad;</script><main>Fallback</main>','text/html')=='Fallback'
assert baseline=={'official':{'sha256':'old'}}
sample='## `config.toml`\nkey: "model",\n type: "boolean",\nkey: "sample_new",\n type: "string",\n## `requirements.toml`\nkey: "ignored",\n type: "boolean",'
changes=m.field_changes(sample)
assert changes['type_changed']==['model'] and changes['added']==['sample_new'] and 'review_model' in changes['absent']
release={'tag_name':'stable','html_url':'https://example.org','prerelease':False}
assert m.stable_release(release)==m.stable_release(dict(release,assets=[{'download_count':999}]))
for invalid in [dict(release,draft=True),dict(release,prerelease=True),{}]:
 try:
  m.stable_release(invalid)
 except ValueError:pass
 else:raise AssertionError('Preview or missing release was accepted')

assert m.package_version(b'2.0.25\n','text')=='2.0.25'
assert m.package_version(b'{"version":"1.6.2","url":"ignored"}','manifest')=='1.6.2'
for payload,kind in [(b'<html>Access denied</html>','text'),(b'1.2.3-alpha','text'),
                     (b'{"release_channel":"preview","version":"1.2.5"}','manifest'),
                     (b'{}','manifest')]:
 try:m.package_version(payload,kind)
 except ValueError:pass
 else:raise AssertionError('Invalid package version accepted')
record={'id':'test','supported_parameters':['tools'],'pricing':{'prompt':'0.002'},'context_length':1024}
meta=m.model_record({'data':[record]},'test')
assert meta['tools'] and meta==m.model_record({'data':[dict(record,rank=7)]},'test')
assert not m.model_record({'data':[record]},'missing')['listed']
assert not m.model_record({'data':[dict(record,supported_parameters=[])]},'test')['tools']
try:
 m.model_record({'data':[]},'test')
except ValueError:pass
else:raise AssertionError('An empty provider response must not count as a delisting')
deadline={'review_by':'2027-01-03'}
assert not m.review_status(deadline,datetime.date(2026,12,1))
assert '前复核' in m.review_status(deadline,datetime.date(2026,12,21))
assert '已到' in m.review_status(deadline,datetime.date(2027,1,3))
assert '已到' in m.review_status(deadline,datetime.date(2027,1,4))
print(f'PASS: {count} lesson contracts, source references, aliases, JSON/TOML syntax; monitor distinguishes unavailable, unreviewed, changed and unchanged')
