#!/usr/bin/env python3
"""Render the Chinese learning courses from reviewed, editable content. No network."""
import html,json,re,sys
sys.dont_write_bytecode=True
import codex_fields
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
CONTENT=ROOT/'content/learning-guides'
sources=json.loads((CONTENT/'sources.json').read_text())
def e(s):return html.escape(str(s),quote=True)
def reader_body(chapter):
 # Real fragment links work with the existing reader, including closed details.
 entries=[]
 def heading(m):
  tag,attrs,label=m.groups()
  found=re.search(r'\bid="([^"]+)"',attrs)
  target=found[1] if found else f'{chapter["id"]}--part-{len(entries)+1}'
  title=html.unescape(re.sub('<[^>]+>','',label))
  entries.append((target,title,tag))
  if not found:attrs+=f' id="{target}"'
  return f'<{tag}{attrs}>{label}</{tag}>'
 if chapter['id']=='config-reference':
  assert chapter['body'].count('<!-- codex-fields -->')==1
  return '<div class="lesson-content">'+chapter['body'].replace('<!-- codex-fields -->',codex_fields.render('zh'))+'</div>'
 body=re.sub(r'<(h3|h4|summary)([^>]*)>(.*?)</\1>',heading,chapter['body'],flags=re.S)
 toc=''
 if chapter['id']=='third-party-models':
  steps=[entry for entry in entries if entry[2]=='h4'][:5]
  references=[entry for entry in entries if entry[2]=='summary']
  primary=''.join(f'<a href="#{e(target)}">{i}. {e(title)}</a>' for i,(target,title,tag) in enumerate(steps,1))
  lookup=''.join(f'<a href="#{e(target)}">{e(title)}</a>' for target,title,tag in references)
  toc=f'<nav class="lesson-toc lesson-toc-grouped" aria-label="本章快速定位"><div><div><b>跟着完整实例做</b>{primary}</div><div><b>带着问题查</b>{lookup}</div></div></nav>'
 elif len(entries)>1 and chapter['id']!='learning-paths':
  items=''.join(f'<a href="#{e(target)}" class="toc-{tag}">{e(title)}</a>' for target,title,tag in entries if tag!='h4' or chapter['id']=='dots')
  toc=f'<nav class="lesson-toc" aria-label="本章快速定位"><b>本章快速定位</b><div>{items}</div></nav>'
 return toc+f'<div class="lesson-content">{body}</div>'
registry=(ROOT/'assets/js/topics.js').read_text()
for slug in ('codex','claude-code'):
 data=json.loads((CONTENT/(slug+'.json')).read_text());chapters=data['chapters'];name=data['name'];date=data['reviewed']
 latest_review=max(c.get("reviewed", date) for c in chapters)
 language_links=''.join(
  f'<a href="{slug}-guide.{lang}.html" hreflang="{lang}" lang="{lang}">{label}</a>'
  for lang,label in [('en','English'),('ja','日本語'),('ko','한국어')]
 )
 language_menu=f'<details class="guide-languages"><summary>语言</summary><nav aria-label="其他语言版本">{language_links}</nav></details>'
 links=[];group=None;sections=[]
 for i,c in enumerate(chapters,1):
  if c['id']=='learning-paths':
   groups={}
   for lesson in chapters:groups.setdefault(lesson['group'],[]).append(lesson)
   roadmap='<div id="course-map" class="course-map">'+''.join('<div><h3>'+e(label)+'</h3>'+''.join(f'<a href="#{e(lesson["id"])}">{e(lesson["title"])}</a>' for lesson in lessons if lesson['id']!='learning-paths')+'</div>' for label,lessons in groups.items())+'</div>'
   c=dict(c,body=re.sub(r'<div class="route-grid">.*?</div>',roadmap,c['body'],count=1,flags=re.S))
  if c['group']!=group:
   if group is not None:links.append('</div>')
   group=c['group'];links.append(f'<div class="nav-group"><div class="gt">{e(group)}</div>')
  links.append(f'<a href="#{e(c["id"])}"><span class="no">{i:02}</span><span>{e(c["title"])}</span></a>')
  evidence=''.join(f'<a href="{e(sources[s]["url"])}">{e(sources[s]["kind"])} · {e(sources[s]["title"])}</a>' for s in c['sources'])
  aliases=''.join(f'<span id="{e(a)}" class="legacy-anchor" aria-hidden="true"></span>' for a in c.get('aliases',[]))
  wayfinding = '' if c['id'] == 'learning-paths' else '<nav class="lesson-wayfinding" aria-label="学习导航"><a href="#course-finder">搜本课</a><a href="#course-map">学习地图</a></nav>'
  sections.append(f'''<section id="{e(c['id'])}">{aliases}
<header class="lesson-head"><h2>{e(c['title'])}</h2>
<div class="lesson-meta"><span>{e(c['level'])} · 约 {c['minutes']} 分钟</span>{wayfinding}</div></header>
<div class="lesson-layout">{reader_body(c)}</div>
<aside class="lesson-check"><b>完成这章，你可以</b><p>{e(c['outcome'])}</p><b>自己检查</b><p>{e(c['check'])}</p><label><input type="checkbox" data-lesson="{e(c['id'])}"> 我已完成练习并理解结果</label></aside>
<div class="lesson-sources"><b>依据与延伸阅读 · {e(c['kind'])}</b>{evidence or '<span>本站原创练习与工程建议。</span>'}<small>资料核对 {e(c.get("reviewed", date))}</small></div>
</section>''')
 links.append('</div>')
 desc = ('从第一个网页到交付，掌握 Skydive、Your dot、切换模型与配置排错。' if slug == 'codex'
         else '安装、换号、写项目规则，跟着示例修改旧项目并验证结果。')
 featured = ([('skydive','Skydive 语音控制'),('dots','Your dot'),('automation','Persistent 长任务'),('model-cost','模型选择')] if slug == 'codex'
             else [('existing-code-lab','下载实战项目'),('project-rules','CLAUDE.md'),('voice-dictation','语音听写'),('model-cost','模型选择')])
 if slug=='codex':featured.append(('config-reference','字段速查'))
 featured.append(('whats-new','版本变化'))
 topic_links = f'<a href="shortcuts.html#{slug}">命令与快捷键 ↗</a>' + ''.join(f'<a href="#{target}">{label}</a>' for target,label in featured)
 config_name = 'config.toml' if slug == 'codex' else 'settings.json'
 tasks=[('第一次使用','setup','安装 → 第一个完整任务'),('提高使用效果','official-practice','官方方法 → 社区经验 → 上下文'),('配置、登录与换号','config-auth','配置文件 → 完整示例 → 账号切换'),('切换第三方模型','third-party-models','DeepSeek 实例 → Kimi / OpenRouter 等'),('解决当前报错','troubleshooting','按现象定位 → 检查配置 → 恢复'),('结合设计与其他工具','design-workflow','Figma → Pencil / pen.dev → 工具组合')]
 task_links=''.join(f'<a href="#{target}"><strong>{label}<span aria-hidden="true"> ↗</span></strong><small>{hint}</small></a>' for label,target,hint in tasks)
 finder=f'''<div id="course-finder" class="course-finder"><label for="guideSearch">搜索{name}指南</label><div class="guide-search-box"><input id="guideSearch" type="search" placeholder="搜索换账号、Kimi、401、{config_name}…" autocomplete="off" aria-controls="guideSearchResults"><button type="button" id="clearGuideSearch" hidden>清空</button></div><p id="guideSearchStatus" role="status"></p><div id="guideSearchResults" hidden></div></div>'''
 plain_contents=''.join(f'<a href="#{e(c["id"])}">{e(c["title"])}</a>' for c in chapters)
 page=f'''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{name} 使用指南 · 从入门到实战 · AI 知识库</title><meta name="description" content="{e(desc)}">
<meta property="og:type" content="article"><meta property="og:title" content="{name} 学习中心"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="https://jackyme.github.io/ai-knowledge-base/topics/{slug}-guide.html"><meta property="og:image" content="https://jackyme.github.io/ai-knowledge-base/assets/img/social-preview.png"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../assets/css/site.css"><link rel="stylesheet" href="../assets/css/reading.css"><link rel="stylesheet" href="../assets/css/learning-guides.css">
<script src="../assets/js/i18n.js"></script></head>
<body class="learning-guide {'claude-course' if slug=='claude-code' else 'codex-course'}" data-course="{slug}">
<header class="topbar"><button class="menu-btn" id="menuBtn" aria-label="打开目录">☰</button><a class="logo" href="../index.html"><span class="mark">AI</span><span>{name}<small>学习中心</small></span></a><div class="right"><a href="{('claude-code' if slug=='codex' else 'codex')}-guide.html">{'Claude Code' if slug=='codex' else 'Codex'} ↗</a><a href="../index.html">主题中心</a>{language_menu}<span class="review-date">最近章节更新 {latest_review}</span></div></header>
<div class="progress" id="prog"></div>
<nav class="sidebar" id="sidebar" aria-label="课程目录"><div class="course-progress"><strong id="courseProgress" aria-live="polite">0 / {len(chapters)} 章已完成</strong><progress id="courseProgressBar" max="{len(chapters)}" value="0" aria-label="学习完成进度"></progress><small>手动标记 · 保存在本浏览器</small></div><div class="side-filter"><input id="sideFilter" placeholder="查找章节…" aria-label="查找章节"></div>{''.join(links)}</nav>
<main class="main"><div class="wrap"><noscript><nav class="static-contents"><details><summary>全部章节</summary>{plain_contents}</details></nav></noscript><div class="hero guide-hub" id="top"><h1>{name} 使用指南</h1>
{finder}
<nav class="guide-featured" aria-label="常用章节">{topic_links}</nav><nav class="task-entrances" aria-label="按任务进入">{task_links}</nav>
<a class="course-start" id="courseStart" href="#first-task">开始第一个练习 →</a></div>
{''.join(sections)}
</div></main><button class="top-btn" id="topBtn" title="回到顶部">↑</button>
<script src="../assets/js/reading.js"></script><script src="../assets/js/study.js"></script><script src="../assets/js/site.js"></script><script src="../assets/js/motion.js"></script><script src="../assets/js/theme-toggle.js"></script><script src="../assets/js/find.js"></script><script src="../assets/js/learning-guides.js"></script></body></html>'''
 if slug=='codex':
  page=page.replace('</head>',codex_fields.ASSETS[0]+'</head>').replace('</body>',codex_fields.ASSETS[1]+'</body>')
 (ROOT/f'topics/{slug}-guide.html').write_text(page)
 # Replace only the requested topic in the existing JS registry.
 pattern=r'(^    href: "topics/'+re.escape(slug)+r'-guide\.html".*?\n    sections: )\[.*?\n\](\n  })'
 entries=[];last=None
 for c in chapters:
  item={'id':c['id'],'label':c['title']}
  if c['group']!=last:item['group']=c['group'];last=c['group']
  if c['id']=='skydive':item.update(quick=True,quickLabel='Skydive 语音')
  if c['id']=='config-reference':item.update(quick=True,quickLabel='配置字段速查')
  if c['id']=='dots':item.update(quick=True,quickLabel='Your dot 实战')
  if c['id']=='existing-code-lab':item.update(quick=True,quickLabel='下载实战项目')
  if c['id'] in ('troubleshooting','config-auth','account-switch'):item.update(quick=True,quickLabel={'troubleshooting':'故障排查','config-auth':'配置入门','account-switch':'换账号'}[c['id']])
  entries.append(item)
 def replace(m):
  before=re.sub(r'desc: "[^"]*"',f'desc: "{desc}"',m[1])
  before=re.sub(r'meta: \[[^\]]*\]',f'meta: ["{latest_review}", "{len(chapters)} 个学习单元", "官方 × 社区 × 实操"]',before)
  before=re.sub(r'keywords: "[^"]*"',f'keywords: "{name} 配置 换账号 登录 Figma Pencil pen.dev 故障 最佳实践 第三方模型 OpenRouter DeepSeek Kimi GLM MiniMax Qwen Gemini Grok Llama 课程"',before)
  return before+json.dumps(entries,ensure_ascii=False,indent=2)+m[2]
 registry,n=re.subn(pattern,replace,registry,flags=re.S|re.M)
 if n!=1:raise SystemExit(f'Expected one registry entry for {slug}, got {n}')
 print(f'{slug}: {len(chapters)} lessons')
(ROOT/'assets/js/topics.js').write_text(registry)
codex_fields.publish_locales()
