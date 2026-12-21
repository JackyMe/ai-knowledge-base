#!/usr/bin/env python3
"""Publish shareable guides and an HTML directory, using the same lessons as the reader."""
from html import escape as escape_html
from pathlib import Path
import re
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'read'
GUIDES = {
    ('codex', 'skydive'): [
        ('Skydive 怎么开，和 Codex 语音有何区别？', '要点屏幕上的按钮，打开桌面侧栏头像旁的 Skydive。只想跟进代码任务，使用任务语音或终端里的 /voice。'),
        ('Skydive or Codex voice? Choose the right control', 'Open Skydive beside your profile to operate apps. To discuss an existing coding task, use voice in the task or /voice in a supported CLI session.'),
        ('Skydive と Codex の音声操作を使い分ける', 'アプリの操作はプロフィール横の Skydive、コードの相談はタスクの音声機能か対応する CLI の /voice を使います。'),
        ('Skydive와 Codex 음성 대화, 어디서 시작할까?', '앱을 조작하려면 프로필 옆 Skydive를 여세요. 코드 작업에 대해 대화하려면 작업 음성 기능 또는 지원되는 CLI의 /voice를 사용합니다.')],
    ('codex', 'dots'): [
        ('Your dot 适合做什么，怎样停止跟进？', '持续留意一件事时，把核查对象、变化条件和停止日期交给 Dot。先试一次只读检查，再决定要不要定期运行。'),
        ('When to use Your dot and how to stop follow-ups', 'Start with a one-time release check. Tell your dot what counts as a change and when to stop before scheduling another check.'),
        ('Your dot に更新を任せる手順と停止方法', 'まず一回だけ更新を確認し、報告する条件と終了日を決めてから繰り返しの作業を依頼します。'),
        ('Your dot에 업데이트 확인을 맡기고 중지하기', '먼저 릴리스 한 건을 확인하고 알림 조건과 종료일을 정한 다음 후속 작업을 맡기세요.')],
    ('codex', 'third-party-models'): [
        ('Codex 怎么切换 DeepSeek、Kimi 和 OpenRouter？', '为每个供应商建立独立 profile，核对 Responses 接口、模型目录与密钥来源。退出后不带该 profile 启动，就能复查原来的配置。'),
        ('Connect Codex to DeepSeek, Kimi or OpenRouter', 'Use a separate profile for each provider. Check the Responses endpoint, catalog and key source. Restart without that profile to check your original configuration.'),
        ('Codex で DeepSeek、Kimi、OpenRouter を切り替える', 'サービスごとに profile を分け、Responses の接続先、モデル一覧、キーを確認します。通常の起動で元の設定を確認できます。'),
        ('Codex에서 DeepSeek, Kimi, OpenRouter 전환하기', '공급자마다 profile을 분리하고 Responses 주소와 모델 목록, 키 출처를 확인합니다. 프로필 없이 시작해 원래 설정을 확인하세요.')],
    ('claude-code', 'third-party-models'): [
        ('Claude Code 怎么换用第三方模型？', '选择厂商提供的 Anthropic 兼容地址。用专用终端临时设置模型和认证，做一次读文件测试，再从供应商记录确认实际用量。'),
        ('Switch model providers in Claude Code', 'Choose a provider with an Anthropic-compatible endpoint. Try it in a separate session and confirm the route in the provider’s usage log.'),
        ('Claude Code で外部モデルに接続する', 'Anthropic 互換の接続先を選びます。別のセッションで試してから、サービス側の利用記録で経路を確認します。'),
        ('Claude Code에서 외부 모델 연결하기', 'Anthropic 호환 주소를 사용해 별도 세션에서 연결한 뒤 공급자의 사용 기록을 확인하세요.')],
    ('codex', 'config-reference'): [
        ('Codex 配置字段速查', '按字段名或用途查找可选值，先用独立 profile 试一次，再改日常配置。模型供应商要在用户配置或 profile 里设置。'),
        ('Codex config.toml field lookup', 'Search by key or task. Try changes in a separate profile. Set the model provider in a user configuration or profile file.'),
        ('Codex の config.toml 設定早見表', '項目名や用途から設定値を探し、独立したプロファイルで試します。プロバイダーはユーザー設定またはプロファイルで指定します。'),
        ('Codex config.toml 필드 검색', '필드 이름이나 용도로 값을 찾고 별도 프로필에서 시험하세요. 모델 공급자는 사용자 설정이나 프로필에서 지정합니다.')],
    ('claude-code', 'config-auth'): [
        ('Claude Code 配置放哪里？', '只给当前项目试一项设置，用 .claude/settings.local.json。团队共享用 .claude/settings.json，个人默认用 ~/.claude/settings.json。改完核对生效来源。'),
        ('Which Claude Code settings.json should I edit?', 'Try project-only changes in .claude/settings.local.json. Use .claude/settings.json for the team and ~/.claude/settings.json for your personal defaults.'),
        ('Claude Code の settings.json はどこに置く？', '個人の試用は .claude/settings.local.json、チーム共有は .claude/settings.json、個人の既定値は ~/.claude/settings.json に保存します。'),
        ('Claude Code settings.json은 어디에 둘까요?', '프로젝트에서 혼자 시험할 때는 .claude/settings.local.json을 사용하세요. 팀 설정은 .claude/settings.json, 개인 기본값은 ~/.claude/settings.json에 둡니다.')],
    ('codex', 'account-switch'): [
        ('Codex 换账号后，怎样确认费用记在哪？', '先在实际运行的终端检查 codex login status。切换后核对工作区、模型提供商和用量，再看用户配置或所选 profile 是否仍指向旧网关。'),
        ('Switch Codex accounts and verify billing', 'Run codex login status in the environment that runs your task. Check the active workspace and provider separately after switching accounts.'),
        ('Codex のアカウント変更と請求先の確認', '実際に使う端末で codex login status を実行し、切り替え後にワークスペースと接続先を個別に確認します。'),
        ('Codex 계정 전환과 청구 경로 확인', '작업을 실행하는 터미널에서 codex login status를 실행하고 전환 후 작업 공간과 공급자를 확인합니다.')],
    ('claude-code', 'account-switch'): [
        ('Claude Code 换账号后为什么还在走 API？', '先对照 claude auth status --text 与会话内的 /status，再查当前终端的认证来源。换邮箱、换组织和改供应商是三个不同动作。'),
        ('Check the active Claude Code account after signing in', 'Compare claude auth status --text with /status in the session. A separate API credential can still affect which provider receives a request.'),
        ('Claude Code のログイン先と API 利用を確認する', '端末で claude auth status --text、会話中に /status を確認します。認証情報の出所と利用先も照合してください。'),
        ('Claude Code 로그인과 API 사용 경로 확인', '터미널의 claude auth status --text와 세션의 /status를 비교하고 키 출처와 실제 사용 경로를 확인하세요.')],
}
INTERFACE = {
    'zh': ('实用速查','带着问题直接查，保留步骤、示例与原始出处。','回到完整课程','本章独立版','资料核对','继续查阅','网站地图','切换深色模式'),
    'en': ('Quick answers','Find the steps, examples and primary references together.','Full guide','Standalone guide','Reviewed','Related guides','Sitemap','Toggle dark mode'),
    'ja': ('目的別の早見表','手順、例、出典をまとめて確認できます。','講座に戻る','この章だけ読む','確認日','関連項目','サイトマップ','テーマ切替'),
    'ko': ('빠른 참조','절차와 예시, 원문을 한 곳에서 확인하세요.','전체 강의','이 장만 보기','자료 확인','관련 글','사이트맵','테마 변경'),
}
SLUGS = {pair:pair[0]+'-'+pair[1] for pair in GUIDES}
BRANDS = {'codex':'Codex','claude-code':'Claude Code'}


def entries(path):
    # Registry files are classic local scripts. Data never comes from a request.
    code = """const fs=require('node:fs'),vm=require('node:vm');
    const s=fs.readFileSync(process.argv[1],'utf8');
    const out=vm.runInNewContext(s+';({TOPICS,PATHS,LEARN})');
    process.stdout.write(JSON.stringify(out));"""
    return json.loads(subprocess.check_output(['node','-e',code,str(path)],text=True))


def block(raw,name,body):
    mark = f'<!-- {name}:start -->'
    end = f'<!-- {name}:end -->'
    assert raw.count(mark)==raw.count(end)==1, name
    return raw[:raw.index(mark)+len(mark)]+'\n'+body+'\n'+raw[raw.index(end):]


def resource(item):
    def link(href,label):
        if not href.startswith('https://'):
            raise ValueError(f'Expected an HTTPS resource, got {href}')
        return f'<a href="{escape_html(href)}" target="_blank" rel="noopener">{escape_html(label)}</a>'
    extras=''.join(link(child['href'],child['label']) for child in item.get('links',[]))
    return (f'<article class="learn"><span class="learn-tag">{escape_html(item["tag"])}</span>'
            f'<h3>{link(item["href"],item["title"]+" ↗")}</h3><p>{escape_html(item["desc"])}</p>'
            f'<div class="quick">{extras}</div></article>')


def handout(lang, i, suffix, pair, strings):
    product, key = pair
    path = ROOT / f'topics/{product}-guide{suffix}.html'
    text = path.read_text(encoding='utf-8')
    section = re.search(r'<section id="'+key+r'">(.*?)</section>',text,re.S)
    assert section, (path, key)
    chapter = re.sub(r'<a class="solo-link".*?</a>', '',section[1],flags=re.S)
    course = path.name
    lesson_ref = f'../topics/{course}#{key}'
    field_lookup = key=='config-reference'
    field_css = '<link rel="stylesheet" href="../assets/css/codex-fields.css">' if field_lookup else ''
    field_js = '<script src="../assets/js/codex-fields.js"></script>' if field_lookup else ''
    name = SLUGS[pair] + suffix + '.html'
    headline, answer = (escape_html(x) for x in GUIDES[pair][i])
    _,_,back,solo,_,related,_,toggle = INTERFACE[lang]
    if lang=='zh':
        content=chapter.split('<div class="lesson-content">',1)[1].split('<aside class="lesson-check">',1)[0].rstrip()
        assert content.endswith('</div></div>')
        content = content[:-12]
        sources = chapter[chapter.index('<div class="lesson-sources">'):]
        content += sources
    else:
        content = chapter.split('</h2>',1)[1]
    # Preserve links to the full article outside this lesson. Same-chapter
    # fragments stay local, including summaries inside closed details.
    ids = set(re.findall(r'\bid="([^"]+)"',content))
    def rebase(m):
        dest=m[1]
        if dest.startswith('#') and dest[1:] not in ids:
            dest='../topics/'+course+dest
        elif not dest.startswith(('#','../','/','https:','http:','mailto:')):
            dest='../topics/'+dest
        return 'href="'+dest+'"'
    content = re.sub(r'href="([^"]+)"',rebase,content)
    lang_menu=''.join(f'<a hreflang="{code}" lang="{code}" href="{SLUGS[pair]}{"" if code=="zh" else "."+code}.html"{""" aria-current="page" """ if code==lang else ""}>{label}</a>'
                      for code,label in zip(INTERFACE,['中','EN','JA','KO']))
    links=''.join(f'<a href="{SLUGS[other]}{suffix}.html">{escape_html(GUIDES[other][i][0])}</a>'
                  for other in GUIDES if other[0]==product and other!=pair)
    doc=f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{headline} · {strings['brand']}</title><meta name="description" content="{answer}">
<link rel="stylesheet" href="../assets/css/site.css">
<link rel="stylesheet" href="../assets/css/reading.css">
<link rel="stylesheet" href="../assets/css/learning-guides.css">
<link rel="stylesheet" href="../assets/css/reference.css">{field_css}
<script src="../assets/js/theme-toggle.js" defer></script></head>
<body class="learning-guide standalone {'claude-course' if product=='claude-code' else ''}">
<header class="topbar">
<a class="logo" href="../index{suffix}.html">{strings['brand']}</a>
<nav aria-label="Languages">{lang_menu}</nav>
<button type="button" id="themeToggle" class="reader-theme" aria-label="{toggle}">◐</button></header>
<main><article>
<a class="course-back" href="{lesson_ref}">← {BRANDS[product]} · {back}</a>
<h1>{headline}</h1><p class="short-answer">{answer}</p>
<div class="ref-body">{content.strip()}</div>
<nav class="related"><h2>{related}</h2>{links}<a href="{lesson_ref}">{back} →</a></nav>
</article></main>
<script src="../assets/js/reading.js"></script>
<script src="../assets/js/reference.js"></script>{field_js}</body></html>
'''
    (OUT/name).write_text(doc,encoding='utf-8')
    bookmark=f'<a class="solo-link" rel="bookmark" href="../read/{name}">{solo} ↗</a>'
    if lang=='zh':
        chapter=chapter.replace('</nav>',bookmark+'</nav>',1)
    else:
        chapter=chapter.replace('</h2>','</h2>'+bookmark,1)
    assert chapter.count('rel="bookmark"')==1
    path.write_text(text[:section.start(1)]+chapter+text[section.end(1):],encoding='utf-8')
    return f'<a href="read/{name}"><small>{BRANDS[product]}</small><span>{headline}</span><b aria-hidden="true">↗</b></a>'


def generate_variants():
    """Record exceptional chapter-local IDs that have no exact target in another edition."""
    variants = {}
    for file in sorted((ROOT/'topics').glob('*.html')):
        if any(file.stem.endswith('.'+lang) for lang in ('en','ja','ko')):
            continue
        local_ids = {}
        for lang in INTERFACE:
            suffix='' if lang=='zh' else '.'+lang
            data=file.with_name(file.stem+suffix+'.html').read_text(encoding='utf-8')
            sections=re.findall(r'<section id="([^"]+)">(.*?)</section>',data,re.S)
            local_ids[lang]={key for key,_ in sections} | {item for _,body in sections
                              for item in re.findall(r'\bid="([^"]+)"',body)}
        all_ids=set.union(*local_ids.values())
        partial=all_ids-set.intersection(*local_ids.values())
        if partial:
            variants[file.stem]={key:[lang for lang,ids in local_ids.items() if key not in ids] for key in sorted(partial)}
    script=ROOT/'assets/js/i18n.js'
    text=script.read_text(encoding='utf-8')
    start,end='  /* chapter-variants:start */','  /* chapter-variants:end */'
    data=json.dumps(variants,ensure_ascii=False,sort_keys=True,separators=(',',':'))
    assert text.count(start)==text.count(end)==1
    script.write_text(text[:text.index(start)]+start+'\n  const chapterVariants = '+data+';\n'+text[text.index(end):],encoding='utf-8')


def main():
    OUT.mkdir(exist_ok=True)
    for i,lang in enumerate(INTERFACE):
        suffix='' if lang=='zh' else '.'+lang
        home=ROOT/f'index{suffix}.html'
        doc=home.read_text(encoding='utf-8')
        strings=json.loads(re.search('id="home-strings" type="application/json">(.*?)</script>',doc)[1])
        registry=entries(ROOT/f'assets/js/topics{suffix}.js')
        name,sub,*_=INTERFACE[lang]
        links=[handout(lang,i,suffix,pair,strings) for pair in GUIDES]
        doc=block(doc,'reference',f'<section id="reference"><div class="section-heading"><div><h2>{name}</h2><p>{sub}</p></div></div><div class="reference-links">'+'\n'.join(links)+'</div></section>')
        # This is visible, real HTML with or without JS. When available, the
        # interactive catalog replaces it using the same data and destinations.
        items=[]
        for topic in registry['TOPICS']:
            chapters=''.join('<a href="'+c.get('href',topic['href'])+('#'+c['id'] if c['id'] else '')+'">'+escape_html(c['label'])+'</a>' for c in topic['sections'])
            items.append(f'''<article class="topic" data-tag="{escape_html(topic['tag'])}"><h3><a href="{topic['href']}">{escape_html(topic['title'])}</a></h3>
<p>{escape_html(topic['desc'])}</p><details><summary>{len(topic['sections'])} {strings['chapterUnit']}</summary><div class="chapter-links">{chapters}</div></details></article>''')
        doc=block(doc,'catalog','\n'.join(items))
        paths=[]
        for route in registry['PATHS']:
            steps=''.join(f'<li><a href="{step["href"].replace("#","?route="+route["id"]+"#")}">{escape_html(step["label"])}</a> · {escape_html(step["note"])}</li>' for step in route['steps'])
            paths.append(f'<details><summary>{escape_html(route["title"])}</summary><p>{escape_html(route["desc"])}</p><ol>{steps}</ol></details>')
        doc=block(doc,'paths','\n'.join(paths))
        doc=block(doc,'resources','\n'.join(map(resource, registry['LEARN'])))
        if 'href="sitemap.xml"' not in doc:
            doc=doc.replace('<span>Curated by','<a href="sitemap.xml">'+INTERFACE[lang][6]+'</a><span>Curated by',1)
        home.write_text(doc,encoding='utf-8')
        print(f'{lang}: {len(links)} reference pages, {len(items)} topics, {len(paths)} projects')

    generate_variants()


if __name__=='__main__':
    main()
