# AI 知识库

[打开中文站](https://jackyme.github.io/ai-knowledge-base/index.html) · [English](README.en.md)

这是一个以实际任务为主的静态学习网站，支持中文、英文、日文和韩文。先看要完成的作品，再选择步骤。也可以直接搜索一个问题、模型名、报错或配置字段。

## 从这里开始

| 我想做什么 | 入口 | 可以核对的结果 |
| --- | --- | --- |
| 第一次用 AI | [把五条会议记录改成通知](https://jackyme.github.io/ai-knowledge-base/index.html?route=start#learning) | 改期、未定地点与最终名额有依据 |
| 分析数据 | [从报名表到三页汇报](https://jackyme.github.io/ai-knowledge-base/index.html?route=report#learning) | 54 行原始记录、50 条有效报名、28 人到场 |
| 查证资料 | [用不同来源更新任务看板](https://jackyme.github.io/ai-knowledge-base/index.html?route=research#learning) | 新决议只改变应更新的那一条 |
| 查编程命令 | [高频操作](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html) · [同键对照](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html?task=ctrlk#compare) · [彩蛋与妙用](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html#gems) | 查清操作位置与后果，收藏命令并下载个人清单 |
| 写代码 | [阅读清单项目](https://jackyme.github.io/ai-knowledge-base/index.html?route=code#learning) | 同名记录不会误删，刷新后仍可用 |
| 改设计 | [验收商品页](https://jackyme.github.io/ai-knowledge-base/index.html?route=design#learning) | 连点、重试、缺货、键盘与窄屏都有检查方法 |
| 查报错 | [环境、登录与计费](https://jackyme.github.io/ai-knowledge-base/index.html?route=fix#learning) | 定位失败来源，恢复后在原环境复测 |
| 部署项目 | [公告发布和回退](https://jackyme.github.io/ai-knowledge-base/index.html?route=ship#learning) | 在本地对照 v1、v2 和恢复后的页面 |
| 学别人如何检查 AI | [一线实践手册](https://jackyme.github.io/ai-knowledge-base/index.html?route=practice#learning) | 六种可迁移的方法，四组可独立评分的结果 |

全站有 21 个主题。中文有 333 个章节入口，英语和韩语各 355 个，日语 359 个。中文 [Codex](https://jackyme.github.io/ai-knowledge-base/topics/codex-guide.html) 和 [Claude Code](https://jackyme.github.io/ai-knowledge-base/topics/claude-code-guide.html) 共 66 章。每种语言都有 8 篇独立速查，可直接分享。

在[编程速查](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html)中，可以从 8 款工具的 40 个常用操作入手，或搜 `/btw`、`Ctrl+O`、`继续昨天的任务`。每条可单独分享。[同名书练习](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html#lab)第一步在页面上完成，进阶练习附本地测试文件。

按 `/` 查找内容，按 `Ctrl K` 或 `⌘ K` 打开章节跳转。收藏和完成进度保存在本浏览器，浏览一个章节不会自动完成练习。被禁用的存储无法跨页保留进度。

[Skydive 与语音](https://jackyme.github.io/ai-knowledge-base/read/codex-skydive.html) · [Your dot](https://jackyme.github.io/ai-knowledge-base/read/codex-dots.html) · [Codex 第三方模型](https://jackyme.github.io/ai-knowledge-base/read/codex-third-party-models.html) · [Claude Code 第三方模型](https://jackyme.github.io/ai-knowledge-base/read/claude-code-third-party-models.html) · [工具版本与迁移](https://jackyme.github.io/ai-knowledge-base/topics/toolchain-changelog.html#breaking)

[Codex 配置字段速查](https://jackyme.github.io/ai-knowledge-base/read/codex-config-reference.html)支持按名称和用途查询 341 个字段。试搜 `model_providers.demo.env_key`，用独立配置试改终端宽度，或对照 10 月清单查旧字段。[Claude Code 配置与恢复](https://jackyme.github.io/ai-knowledge-base/read/claude-code-config-auth.html)用一个显示偏好练习合并和撤销设置。

[阅读论文与更正记录](https://jackyme.github.io/ai-knowledge-base/topics/ai-leverage-guide.html#research--paper) · [文献去重与比较](https://jackyme.github.io/ai-knowledge-base/topics/ai-leverage-guide.html#research--review) · [用材料写文章](https://jackyme.github.io/ai-knowledge-base/topics/ai-leverage-guide.html#writing--article)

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
| Codex 配置字段与旧链接 | `content/learning-guides/codex-fields.json` 记录名称、类型、分组、稳定编号和结构版本。四语说明在 `codex-fields-*.json`，界面文字在 `codex-field-ui.json` |
| 办公项目、练习数据、报告模板 | `content/workshop/` 与 `scripts/build-workshop.py` |
| 编程命令、按键与练习 | `content/shortcuts/`、`scripts/shortcut_data.py` 和 `scripts/build-shortcuts.py`，同时更新四语课程入口与首页卡片 |
| 一线实践手册 | `content/field-guide/` 与 `scripts/build-field-guide.py` |
| 其他主题及编程课外语版 | `topics/`，Docker 独立课在 `topics/docker/` |
| 首页、学习路线、分类与快捷入口 | `index*.html` 和 `assets/js/topics*.js`，保留生成区标记 |
| 检索、进度与阅读 | `assets/js/find.js`、`study.js`、`home.js`、`site.js` 和 `reading.js` |
| 速查与固定网址 | `scripts/build-reference.py` 从课程提取正文，生成 `read/`、回链、无脚本目录与跨语言缺失锚点清单 |
| 页面摘要、规范地址、语言互链与结构化数据 | `scripts/build-discovery.py` 的 GUIDES、DOCKER 及页面原始标题摘要 |

改动后按下面的顺序生成。生成页面和索引一并提交。不要手工修改生成区、历史快照或 `topics/_backup/`。

```sh
python3 scripts/build-learning-guides.py
python3 scripts/build-workshop.py
python3 scripts/build-field-guide.py
python3 scripts/build-shortcuts.py
python3 scripts/build-reference.py
python3 scripts/build-search-index.py
python3 scripts/build-sitemap.py
python3 scripts/build-discovery.py
```

来源检测单独运行。它会标注重要功能和到期复核时间，文档内容变化仍须人工确认。失败时保留旧指纹，无法读取的链接应另行打开原文。未逐一核查时不要批量接受基线。

```sh
python3 scripts/check-guide-sources.py --output /tmp/guide-source-report.json
python3 scripts/check-guide-sources.py --only cx-releases-all cc-releases-all cx-reference-live --output /tmp/guide-versions.json
python3 scripts/check-guide-sources.py --only desk-antigravity-manifest desk-trae-manifest desk-grok-build-manifest desk-opencode-stable desk-copilot-stable desk-kimi-releases desk-claude-code-buddy --output /tmp/desk-versions.json
```

第二条只检查两个稳定发行版以及 Codex 公开配置表。第三条看其他编程助手的公开构建、发行说明和限时活动。Antigravity 单独核对 Apple 芯片 Mac，TRAE CLI 使用中国版清单。报告分别列出新增字段、从文档消失的旧字段和类型变化。核对过某个来源后，用 `--only` 指定相应 ID 再加 `--accept-reviewed`。请求失败或字段差异未处理时不会覆盖该来源的旧指纹。命令不修改教程。

## 验收与发布

结构验证需要 Python 3.11+ 和 Node.js 20+。结构和翻译检查默认离线运行。英文、日文和韩文 Codex 课程中，字段清单也由编程课程生成器更新。

```sh
python3 scripts/check_content_structure.py
python3 scripts/check_static_links.py
python3 scripts/check_translation_parity.py
python3 scripts/check_discovery.py
node scripts/check_language_routes.cjs
python3 scripts/check-learning-content.py
python3 scripts/check-shortcuts.py
node scripts/check-shortcut-search.cjs
python3 scripts/check_codex_reference.py
git diff --check
```

要独立核对公开文档和真实发行版，安装 `jsonschema` 后将官方同版文件下载到临时目录。下方命令对照官网字段名和类型，先核对固定版文件的 SHA-256，再校验课程示例。官网内容若有变化，先审阅差异。编程课程保留 2026-10-20 的历史结构，当前示例使用 CLI 0.179.0 的结构校验。

```sh
check_dir=$(mktemp -d)
curl -fsSL https://learn.chatgpt.com/docs/config-file/config-reference.md -o "$check_dir/reference.md"
curl -fsSL https://raw.githubusercontent.com/openai/codex/rust-v0.179.0/codex-rs/core/config.schema.json -o "$check_dir/release.json"
python3 scripts/check_codex_reference.py --reference-markdown "$check_dir/reference.md" --release-schema "$check_dir/release.json" --json-schema
```

交互测试需本地预览服务器、Playwright 及对应浏览器。默认使用 Chromium，用 `LAYOUT_BROWSER=firefox` 或 `LAYOUT_BROWSER=webkit` 切换引擎。可用 `SITE_BASE_URL` 指定其他预览目录。测试使用临时浏览器，不要提供个人凭据。

```sh
node scripts/check-reader.cjs
node scripts/check-shortcuts.cjs
node scripts/check-config-lookup.cjs
node scripts/check_navigation.cjs
node scripts/check-learning-guides.cjs
node scripts/check-practical-exercises.cjs
node scripts/check-workshop.cjs
node scripts/check-workshop-project.cjs
node scripts/check-docker-diagrams.cjs
node scripts/check_site_layout.cjs
```

需要重绘四语分享卡片时运行 `node scripts/render-previews.cjs`。打包已经提交的公开文件可运行 `python3 scripts/package_site.py /tmp/ai-knowledge-base.zip`。发布后重试公开网址的搜索、章节、下载与无脚本速查。站点地图描述可供发现的页面，具体收录和引用由搜索服务决定。

[速查核验记录](docs/shortcuts-2026-12-22.md) · [课程更新记录](docs/reader-update-2026-12-21.md) · [代码许可](LICENSE)
