# AI 知识库

[打开中文站](https://jackyme.github.io/ai-knowledge-base/index.html) · [English](README.en.md)

这是一个以实际任务为主的静态学习网站，支持中文、英文、日文和韩文。先看要完成的作品，再选择步骤。也可以直接搜索一个问题、模型名、报错或配置字段。

## 从这里开始

| 我想做什么 | 入口 | 可以核对的结果 |
| --- | --- | --- |
| 第一次用 AI | [把五条会议记录改成通知](https://jackyme.github.io/ai-knowledge-base/index.html?route=start#learning) | 改期、未定地点与最终名额有依据 |
| 分析数据 | [从报名表到三页汇报](https://jackyme.github.io/ai-knowledge-base/index.html?route=report#learning) | 54 行原始记录、50 条有效报名、28 人到场 |
| 查证资料 | [用不同来源更新任务看板](https://jackyme.github.io/ai-knowledge-base/index.html?route=research#learning) | 新决议只改变应更新的那一条 |
| 写代码 | [阅读清单项目](https://jackyme.github.io/ai-knowledge-base/index.html?route=code#learning) | 同名记录不会误删，刷新后仍可用 |
| 改设计 | [验收商品页](https://jackyme.github.io/ai-knowledge-base/index.html?route=design#learning) | 连点、重试、缺货、键盘与窄屏都有检查方法 |
| 查报错 | [环境、登录与计费](https://jackyme.github.io/ai-knowledge-base/index.html?route=fix#learning) | 定位失败来源，恢复后在原环境复测 |
| 部署项目 | [公告发布和回退](https://jackyme.github.io/ai-knowledge-base/index.html?route=ship#learning) | 在本地对照 v1、v2 和恢复后的页面 |
| 学别人如何检查 AI | [一线实践手册](https://jackyme.github.io/ai-knowledge-base/index.html?route=practice#learning) | 六种可迁移的方法，四组可独立评分的结果 |

全站有 20 个主题。中文有 324 个章节入口，英语和韩语各 347 个，日语 351 个。中文 [Codex](https://jackyme.github.io/ai-knowledge-base/topics/codex-guide.html) 和 [Claude Code](https://jackyme.github.io/ai-knowledge-base/topics/claude-code-guide.html) 共 65 章。配置字段表保留 2026-10-20 的历史快照。

按 `/` 查找内容，按 `Ctrl K` 或 `⌘ K` 打开章节跳转。收藏和完成进度保存在本浏览器，浏览一个章节不会自动完成练习。被禁用的存储无法跨页保留进度。

[Skydive 与语音](https://jackyme.github.io/ai-knowledge-base/read/codex-skydive.html) · [Your dot](https://jackyme.github.io/ai-knowledge-base/read/codex-dots.html) · [Codex 第三方模型](https://jackyme.github.io/ai-knowledge-base/read/codex-third-party-models.html) · [Claude Code 第三方模型](https://jackyme.github.io/ai-knowledge-base/read/claude-code-third-party-models.html) · [工具版本与迁移](https://jackyme.github.io/ai-knowledge-base/topics/toolchain-changelog.html#breaking)

## 本地预览

无需构建即可预览已提交的文件。用 Python 3 在仓库根目录运行下列命令，再访问 [本地中文站](http://127.0.0.1:4173/index.html)。

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

## 更新内容

重大功能的审阅原则见 [项目记忆](AGENTS.md)。版本、地区、费用和授权以对应产品官方说明及实际账号为准。只给确实复核过的内容更新日期，分开记录厂商原文、作者经验和本站实验。

| 要修改的内容 | 维护位置 |
| --- | --- |
| 中文编程课程 | `content/learning-guides/{codex,claude-code,sources}.json` |
| 办公项目、练习数据、报告模板 | `content/workshop/` 与 `scripts/build-workshop.py` |
| 一线实践手册 | `content/field-guide/` 与 `scripts/build-field-guide.py` |
| 其他主题及编程课外语版 | `topics/`，Docker 独立课在 `topics/docker/` |
| 首页、学习路线、分类与快捷入口 | `index*.html` 和 `assets/js/topics*.js`，保留生成区标记 |
| 检索、进度与阅读 | `assets/js/find.js`、`study.js`、`home.js`、`site.js` 和 `reading.js` |
| 速查与固定网址 | `scripts/build-reference.py` 从课程提取正文，生成 `read/`、回链和无脚本目录 |
| 页面摘要、规范地址、语言互链与结构化数据 | `scripts/build-discovery.py` 的 GUIDES、DOCKER 及页面原始标题摘要 |

改动后按下面的顺序生成。生成页面和索引一并提交。不要手工修改生成区、历史快照或 `topics/_backup/`。

```sh
python3 scripts/build-learning-guides.py
python3 scripts/build-workshop.py
python3 scripts/build-field-guide.py
python3 scripts/build-reference.py
python3 scripts/build-search-index.py
python3 scripts/build-sitemap.py
python3 scripts/build-discovery.py
```

来源检测单独运行。它会标注重要功能和到期复核时间，文档内容变化仍须人工确认。失败时保留旧指纹，无法读取的链接应另行打开原文。未逐一核查时不要批量接受基线。

```sh
python3 scripts/check-guide-sources.py --output /tmp/guide-source-report.json
```

## 验收与发布

结构验证需要 Python 3.11+ 和 Node.js 20+。配置样例的完整 Draft 7 验证可另加 `--json-schema`，需安装 `jsonschema`。

```sh
python3 scripts/check_content_structure.py
python3 scripts/check_static_links.py
python3 scripts/check_translation_parity.py
python3 scripts/check_discovery.py
node scripts/check_language_routes.cjs
python3 scripts/check-learning-content.py
python3 scripts/check_codex_reference.py
git diff --check
```

交互测试需本地预览服务器、Playwright 及对应浏览器。默认使用 Chromium，用 `LAYOUT_BROWSER=firefox` 或 `LAYOUT_BROWSER=webkit` 切换引擎。可用 `SITE_BASE_URL` 指定其他预览目录。测试使用临时浏览器，不要提供个人凭据。

```sh
node scripts/check-reader.cjs
node scripts/check_navigation.cjs
node scripts/check-learning-guides.cjs
node scripts/check-practical-exercises.cjs
node scripts/check-workshop.cjs
node scripts/check-workshop-project.cjs
node scripts/check-docker-diagrams.cjs
node scripts/check_site_layout.cjs
```

需要重绘四语分享卡片时运行 `node scripts/render-previews.cjs`。打包已经提交的公开文件可运行 `python3 scripts/package_site.py /tmp/ai-knowledge-base.zip`。发布后重试公开网址的搜索、章节、下载与无脚本速查。站点地图描述可供发现的页面，具体收录和引用由搜索服务决定。

[更新记录](docs/reader-update-2026-12-21.md) · [代码许可](LICENSE)
