#!/usr/bin/env python3
"""Compare public source content with a reviewed baseline; never rewrite lessons.
--accept-reviewed explicitly records successfully fetched content as a new baseline.
Run that option only AFTER reviewing changed material. Failures never overwrite it.
"""
import argparse,concurrent.futures,datetime,hashlib,json,os,re,ssl,sys,urllib.request
sys.dont_write_bytecode=True
from html.parser import HTMLParser
from pathlib import Path
from codex_fields import SPEC, official_fields
from shortcut_data import records, permalink
ROOT=Path(__file__).resolve().parent.parent
CONTENT=ROOT/'content/learning-guides'
def trust_store():
    # Some Python.org macOS builds have no Python-specific CA file. Continue
    # validating TLS, and respect explicit environment overrides.
    paths = ssl.get_default_verify_paths()
    if not (paths.cafile or paths.capath or os.environ.get('SSL_CERT_FILE') or os.environ.get('SSL_CERT_DIR')):
        system = Path('/etc/ssl/cert.pem')
        if system.is_file():
            return ssl.create_default_context(cafile=system)
    return ssl.create_default_context()


def review_status(source, today):
    review_by = source.get('review_by')
    if not review_by:
        return ''
    remaining = (datetime.date.fromisoformat(review_by) - today).days
    if remaining <= 0:
        return f'已到复核日 {review_by}'
    if remaining <= 21:
        return f'{review_by} 前复核'
    return ''


class Text(HTMLParser):
    def __init__(self):
        super().__init__();self.skip=0;self.parts=[]
    def handle_starttag(self,tag,attrs):
        if tag in ('script','style','svg','noscript'):self.skip+=1
    def handle_endtag(self,tag):
        if tag in ('script','style','svg','noscript') and self.skip:self.skip-=1
    def handle_data(self,data):
        if not self.skip:self.parts.append(data)
def normalized(body,content_type):
    if 'html' in content_type:
        # Some Model Studio guides deliver their HTML article as JSON data.
        # Decode that one public field without executing any page code.
        embedded = re.search(r'window\.__ICE_PAGE_PROPS__\s*=\s*',body)
        if embedded:
            try:
                props, _ = json.JSONDecoder().raw_decode(body, embedded.end())
                article = props['docDetailData']['storeData']['data']['content']
                if isinstance(article, str) and article.strip():
                    body = article
            except (ValueError, KeyError, TypeError):
                pass
        # Prefer article/main content, excluding changing site-wide navigation.
        match=re.search(r'<article\b[^>]*>(.*?)</article>',body,re.S|re.I) or re.search(r'<main\b[^>]*>(.*?)</main>',body,re.S|re.I)
        parser=Text();parser.feed(match[1] if match else body);body=' '.join(parser.parts)
    return re.sub(r'\s+',' ',body).strip()
def compare(result,baseline):
    if result.get('error'):return 'unavailable'
    previous=baseline.get(result['id'])
    if not previous or not previous.get('sha256'):return 'unreviewed'
    return 'unchanged' if previous['sha256']==result['sha256'] else 'changed'
def field_changes(raw):
    current=official_fields(raw)
    saved={key:item['type'] for key,item in SPEC['fields'].items()}
    return {'added':sorted(current.keys()-saved.keys()),
            'absent':sorted(saved.keys()-current.keys()),
            'type_changed':sorted(k for k in saved.keys() & current.keys() if saved[k]!=current[k])}


def stable_release(data):
    if not data.get('tag_name') or not data.get('html_url') or data.get('draft') or data.get('prerelease'):
        raise ValueError('Expected a published stable release')
    return {k:data.get(k) for k in ('tag_name','html_url','published_at','body','prerelease')}


def model_record(data, slug):
    # Ignore rankings, request counters and changes to unrelated models.
    records=data.get('data')
    if not isinstance(records,list) or not records:
        raise ValueError('Expected a nonempty public model list')
    record=next((m for m in records if m.get('id')==slug),None)
    if not record:
        return {'id':slug,'listed':False}
    if not isinstance(record.get('supported_parameters'),list):
        raise ValueError('Incomplete model capabilities')
    return {'id':slug,'listed':True,'tools':'tools' in record['supported_parameters'],
            'context_length':record.get('context_length'),'pricing':record.get('pricing'),
            'expiration_date':record.get('expiration_date')}


def package_version(payload, kind):
    """Extract the published build ID, ignoring CDN links and signature metadata."""
    if kind=='text':
        tag=payload.decode('ascii').strip()
    elif kind=='manifest':
        record=json.loads(payload)
        if record.get('release_channel','stable')!='stable':
            raise ValueError('Not a stable build manifest')
        tag=record.get('version')
    else:
        raise ValueError('Unknown version source')
    if not isinstance(tag,str) or not re.fullmatch(r'[0-9]+(?:\.[0-9]+){2}',tag):
        raise ValueError('Expected a version number')
    return tag


def fetch(item, context=None):
    key,source=item;url=source.get('monitor_url',source['url'])
    result={'id':key,'title':source['title'],'url':source['url'],'fetched_url':url}
    try:
        request=urllib.request.Request(url,headers={'User-Agent':'LearningGuideSourceCheck/1.0 (+public documentation change detection)'})
        with urllib.request.urlopen(request,timeout=30,context=context) as response:
            payload=response.read(8_000_001)
            if len(payload)>8_000_000:raise ValueError('Source exceeds 8 MB limit')
            content_type = response.headers.get_content_type()
            if content_type == 'application/pdf' or url.lower().endswith('.pdf'):
                if not payload.startswith(b'%PDF-') or b'%%EOF' not in payload[-2048:]:
                    raise ValueError('Invalid or incomplete PDF')
                result.update(sha256=hashlib.sha256(payload).hexdigest(), bytes=len(payload), resolved_url=response.url)
                return result
            if source.get('track_version'):
                body=package_version(payload,source['track_version'])
                result.update(stable_tag=body,release_url=source['url'])
            elif source.get('track_catalog'):
                models=json.loads(payload).get('data')
                if not models or not isinstance(models,list):
                    raise ValueError('Missing model catalog')
                # A popular listing can reorder its models even if no ID changed.
                codes=sorted({entry['id'] for entry in models})
                result['catalog_size']=len(codes)
                body=json.dumps(codes)
            elif source.get('track_model'):
                metadata=model_record(json.loads(payload),source['track_model'])
                result['model']=metadata
                body=json.dumps(metadata,sort_keys=True)
            elif source.get('track_release'):
                release=stable_release(json.loads(payload))
                result['stable_tag']=release['tag_name']
                result['release_date']=release['published_at']
                result['release_url']=release['html_url']
                # Asset downloads and reaction counters change without a release.
                body=json.dumps(release, sort_keys=True)
            else:
                raw=payload.decode('utf-8')
                if key=='cx-reference-live':
                    result['field_changes']=field_changes(raw)
                body=normalized(raw,content_type)
            if len(body)<80 and 'model' not in result and 'stable_tag' not in result:raise ValueError('Empty or unexpectedly short source')
            if any(x in body[:500].lower() for x in ('just a moment...','verify you are human','checking your browser')):raise ValueError('Access challenge instead of article')
            result.update(sha256=hashlib.sha256(body.encode()).hexdigest(),characters=len(body),resolved_url=response.url)
    except Exception as exc:result['error']=str(exc)
    return result

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--accept-reviewed',action='store_true',help='Record confirmed content for the selected sources')
    parser.add_argument('--only',nargs='+',metavar='ID',help='Check only the specified source IDs')
    parser.add_argument('--output',type=Path,default=ROOT/'docs/guide-source-report.json')
    args=parser.parse_args()
    sources=json.loads((CONTENT/'sources.json').read_text())
    if args.only:
        unknown=set(args.only)-sources.keys()
        if unknown:
            parser.error('Unknown source IDs: '+', '.join(sorted(unknown)))
        sources={key:value for key,value in sources.items() if key in args.only}
    baseline_path=CONTENT/'source-baseline.json'
    baseline=json.loads(baseline_path.read_text()) if baseline_path.exists() else {}
    stamp=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).isoformat(timespec='seconds')
    context=trust_store()
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        results=list(pool.map(lambda item: fetch(item,context),sources.items()))
    mapping={key:[] for key in sources}
    for slug in ('codex','claude-code'):
        guide=json.loads((CONTENT/(slug+'.json')).read_text())
        for chapter in guide['chapters']:
            for key in chapter['sources']:
                if key not in mapping:continue
                mapping[key].append(f'topics/{slug}-guide.html#{chapter["id"]}')
    # Reuse the reviewed source catalog; exact per-operation links remain in JSON.
    # Keep the human report compact when one command table has dozens of dependents.
    by_url={source['url']:key for key,source in sources.items()}
    shortcuts={}
    for data in records():
        tool=data['tool']
        for item in data['items']:
            target='topics/shortcuts.html#'+permalink(tool,item)
            shortcuts[target]='topics/shortcuts.html#'+tool
            for ref in item['sources']:
                source_id=by_url.get(data['sources'][ref]['url'])
                if source_id:
                    mapping[source_id].append(target)
        release_key={'codex':'cx-releases-all','claude-code':'cc-releases-all',
                     'copilot':'desk-copilot-stable','opencode':'desk-opencode-stable',
                     'kimi':'desk-kimi-releases','antigravity':'desk-antigravity-changelog'}.get(tool)
        for key in (release_key,'desk-'+tool+'-manifest'):
            if key in mapping and (key==release_key or not mapping[key]):
                mapping[key].append('topics/shortcuts.html#'+tool)
    today=datetime.date.fromisoformat(stamp[:10])
    for item in results:
        item['state']=compare(item,baseline)
        source=sources[item['id']]
        item['affected_chapters']=mapping[item['id']]
        item['review_window']=review_status(source,today)
        item['priority']=source.get('priority','reference')
        if any(item.get('field_changes',{}).values()):
            item['state']='changed'
        if args.accept_reviewed and not item.get('error') and not any(item.get('field_changes',{}).values()):
            baseline[item['id']]={'sha256':item['sha256'],'accepted_at':stamp,'fetched_url':item['fetched_url']}
    report={'checked_at':stamp,'note':'Detection is not content review. Source changes require editorial verification; unavailable is not unchanged.','results':results}
    args.output.parent.mkdir(parents=True,exist_ok=True);args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    if args.accept_reviewed:baseline_path.write_text(json.dumps(baseline,ensure_ascii=False,indent=2)+'\n')
    labels={'changed':'内容有变化，待复核','unreviewed':'尚无已确认指纹','unchanged':'指纹未变化','unavailable':'获取失败，状态未知'}
    md=['# 学习指南来源检测',f'检查时间：{stamp}（北京时间）','这里只检测内容变化，不证明教程已经同步或事实未变化。','','| 来源 | 状态 | 受影响章节数 |','| --- | --- | --- |']
    releases=[x for x in results if x.get('stable_tag') and (x['fetched_url'].endswith('/latest') or sources[x['id']].get('track_version'))]
    if releases:
        md.insert(4,' · '.join(f"[{item['title']} · {item['stable_tag']}]({item['release_url']})" for item in releases))
        md.insert(5,'')
    priority=[r for r in results if r['review_window'] or (r['priority']=='product' and r['state']!='unchanged')]
    if priority:
        notes=['## 优先核查产品变化与到期事项','',
               '核查桌面与移动端的新入口、套餐、地区和分批开放条件。比较稳定版和预览版，确认后同步课程、独立速查、首页与迁移说明。','']
        for item in priority:
            flag=' · '.join(filter(None,[labels[item['state']],item['review_window']]))
            affected=item['affected_chapters']
            guides=[r for r in affected if not r.startswith('topics/shortcuts.html#')]
            desk=[r for r in affected if r.startswith('topics/shortcuts.html#')]
            if len(desk)>4:
                desk=list(dict.fromkeys(shortcuts.get(r,r) for r in desk))
            links='、'.join(f"[{ref.split('/')[1].replace('-guide.html#',' / ').replace('shortcuts.html#','速查 / ')}](https://jackyme.github.io/ai-knowledge-base/{ref})" for ref in guides+desk)
            notes.append(f"- [{item['title']}]({item['url']}) · {flag}　{links}")
            if item.get('model'):
                model=item['model']
                if model.get('listed'):
                    notes.append(f"  - `{model['id']}` · 工具调用 {'支持' if model['tools'] else '未列出'} · 上下文 {model['context_length']} · 停用日期 {model['expiration_date'] or '未列出'}")
                else:
                    notes.append(f"  - 当前公开目录中查不到 `{model['id']}`，请复核教程示例和替代模型。")
            for field,status in [('added','新列出'),('absent','不再列出'),('type_changed','类型有变化')]:
                keys=item.get('field_changes',{}).get(field,[])
                if keys:
                    notes.append(f"  - {status} {len(keys)} 项　"+'、'.join(f'`{k}`' for k in keys[:12]))
        split=md.index('| 来源 | 状态 | 受影响章节数 |')
        md[split:split]=notes+['','## 全部来源','']
    for item in results:md.append(f'| [{item["title"]}]({item["url"]}) | {labels[item["state"]]} | {len(item["affected_chapters"])} |')
    md += ['','获取失败应通过浏览器或官方替代入口复核，不能自动更新核对日期。','详细错误、来源指纹与章节映射见同名 JSON 报告。']
    args.output.with_suffix('.md').write_text('\n'.join(md)+'\n')
    print(json.dumps({state:sum(r['state']==state for r in results) for state in labels},ensure_ascii=False))
if __name__=='__main__':main()
