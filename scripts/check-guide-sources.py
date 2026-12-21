#!/usr/bin/env python3
"""Compare public source content with a reviewed baseline; never rewrite lessons.
--accept-reviewed explicitly records successfully fetched content as a new baseline.
Run that option only AFTER reviewing changed material. Failures never overwrite it.
"""
import argparse,concurrent.futures,datetime,hashlib,json,os,re,ssl,urllib.request
from html.parser import HTMLParser
from pathlib import Path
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
def fetch(item, context=None):
    key,source=item;url=source.get('monitor_url',source['url'])
    result={'id':key,'title':source['title'],'url':source['url'],'fetched_url':url}
    try:
        request=urllib.request.Request(url,headers={'User-Agent':'LearningGuideSourceCheck/1.0 (+public documentation change detection)'})
        with urllib.request.urlopen(request,timeout=15,context=context) as response:
            payload=response.read(8_000_001)
            if len(payload)>8_000_000:raise ValueError('Source exceeds 8 MB limit')
            content_type = response.headers.get_content_type()
            if content_type == 'application/pdf' or url.lower().endswith('.pdf'):
                if not payload.startswith(b'%PDF-') or b'%%EOF' not in payload[-2048:]:
                    raise ValueError('Invalid or incomplete PDF')
                result.update(sha256=hashlib.sha256(payload).hexdigest(), bytes=len(payload), resolved_url=response.url)
                return result
            if content_type == 'application/json' and source.get('track_release'):
                data = json.loads(payload)
                if not data.get('tag_name') or not data.get('html_url'):
                    raise ValueError('Release metadata is incomplete')
                # Assets may change download counters without a new release.
                body=json.dumps({k:data.get(k) for k in ('tag_name','html_url','published_at','body','prerelease')}, sort_keys=True)
            else:
                body=normalized(payload.decode('utf-8'), content_type)
            if len(body)<80:raise ValueError('Empty or unexpectedly short source')
            if any(x in body[:500].lower() for x in ('just a moment...','verify you are human','checking your browser')):raise ValueError('Access challenge instead of article')
            result.update(sha256=hashlib.sha256(body.encode()).hexdigest(),characters=len(body),resolved_url=response.url)
    except Exception as exc:result['error']=str(exc)
    return result

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--accept-reviewed',action='store_true')
    parser.add_argument('--output',type=Path,default=ROOT/'docs/guide-source-report.json')
    args=parser.parse_args()
    sources=json.loads((CONTENT/'sources.json').read_text())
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
                mapping[key].append(f'topics/{slug}-guide.html#{chapter["id"]}')
    today=datetime.date.fromisoformat(stamp[:10])
    for item in results:
        item['state']=compare(item,baseline)
        source=sources[item['id']]
        item['affected_chapters']=mapping[item['id']]
        item['review_window']=review_status(source,today)
        item['priority']=source.get('priority','reference')
        if args.accept_reviewed and not item.get('error'):
            baseline[item['id']]={'sha256':item['sha256'],'accepted_at':stamp,'fetched_url':item['fetched_url']}
    report={'checked_at':stamp,'note':'Detection is not content review. Source changes require editorial verification; unavailable is not unchanged.','results':results}
    args.output.parent.mkdir(parents=True,exist_ok=True);args.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    if args.accept_reviewed:baseline_path.write_text(json.dumps(baseline,ensure_ascii=False,indent=2)+'\n')
    labels={'changed':'内容有变化，待复核','unreviewed':'尚无已确认指纹','unchanged':'指纹未变化','unavailable':'获取失败，状态未知'}
    md=['# 学习指南来源检测',f'检查时间：{stamp}（北京时间）','这里只检测内容变化，不证明教程已经同步或事实未变化。','','| 来源 | 状态 | 受影响章节数 |','| --- | --- | --- |']
    priority=[r for r in results if r['review_window'] or (r['priority']=='product' and r['state']!='unchanged')]
    if priority:
        notes=['## 优先核查产品变化与到期事项','',
               '核查桌面与移动端的新入口、套餐、地区和分批开放条件。比较稳定版和预览版，确认后同步课程、独立速查、首页与迁移说明。','']
        for item in priority:
            flag=' · '.join(filter(None,[labels[item['state']],item['review_window']]))
            links='、'.join(f"[{ref.split('/')[1].replace('-guide.html#',' / ')}](https://jackyme.github.io/ai-knowledge-base/{ref})" for ref in item['affected_chapters'])
            notes.append(f"- [{item['title']}]({item['url']}) · {flag}　{links}")
        md[4:4]=notes+['','## 全部来源','']
    for item in results:md.append(f'| [{item["title"]}]({item["url"]}) | {labels[item["state"]]} | {len(item["affected_chapters"])} |')
    md += ['','获取失败应通过浏览器或官方替代入口复核，不能自动更新核对日期。','详细错误、来源指纹与章节映射见同名 JSON 报告。']
    args.output.with_suffix('.md').write_text('\n'.join(md)+'\n')
    print(json.dumps({state:sum(r['state']==state for r in results) for state in labels},ensure_ascii=False))
if __name__=='__main__':main()
