# AI 知识库

聚合 AI 使用方法、编程工具、设计创作和工程基础的静态知识网站，提供中文、英文、日文、韩文四种语言。

[在线网站](https://jackyme.github.io/ai-knowledge-base) · [English](README.en.md)

## 内容与使用

8 类目录、19 个主题、每种语言 56 个 HTML 文件（含 1 个旧配置地址的跳转页）；中文 317 个章节入口，英文/韩文 340 个、日文 344 个（含日文补充检查章节）。其中 Docker 包含 35 课。首页支持主题筛选、章节展开、全文搜索、快捷键与继续阅读；文章提供目录、分页、深色模式和可滚动表格。

| 分类 | 主题 |
| --- | --- |
| 办公与学习 | 11 项带材料、示例答案、纠错与自测的练习 |
| AI 入门与方法 | AI 入门、提示词与上下文、能力拓展 |
| 编程工具与模型 | Claude Code、Codex、Google AI、Antigravity、Grok |
| 设计与创作 | Pencil 文档、Pencil × Claude Code、UI 协作、GPT 图像 |
| 问题排查 | 环境与登录、Android Crash / ANR |
| 工程基础 | 服务器与网络、Docker |
| 自动化与智能体 | 浏览器与桌面操作实战 |
| 更新日志 | 官方更新入口、参数变化、升级检查 |

Codex / Claude Code 中文主题已于 2026-10-23 全面重构，现共 64 个学习单元（2026-10-24 新增两章第三方模型接入）：学习路线、官方方法、社区经验、首次交付练习、配置与换号、故障诊断、设计工具协作及自动化。每章都有学习目标、可执行步骤、过关标准和来源；浏览器保存手动学习进度。英文、日文、韩文保留独立章节结构和有日期的配置快照。旧 Codex 字段数据仅作为 2026-10-20 历史快照保留。

[本次重构与维护说明](docs/learning-guides-rebuild-2026-10-23.md)。正文来源为 `content/learning-guides/*.json`，使用 `python3 scripts/build-learning-guides.py` 生成页面与中文注册表，再运行搜索索引生成脚本。不要直接修改生成后的两份中文 HTML。

内容包括官方资料摘要和方法示例。产品版本、费用与账号权限应以相应官方页面和实际环境为准；不能把示例视为所有环境都已实测。

工作坊练习和界面文案在 `content/workshop/`，各语言共用章节 ID。运行 `python3 scripts/build-workshop.py` 生成页面、首页目录和练习 CSV。首页的 7 条学习路线使用各语言注册表里的 PATHS，路线上下文随 URL 传递。

## 本地运行

无需构建。使用 HTTP 静态服务器预览：

```sh
npm run dev -- --listen 4173
```

此命令通过 `npx serve` 启动服务器，首次运行可能下载开发工具。站点运行时不依赖前端框架。

## 维护与验证

- `index*.html`：四语言首页及界面文案。
- `assets/js/topics*.js`：主题、章节、学习路线和资源注册表。
- `assets/js/home.js`、`assets/css/home.css`：共享首页交互与样式。
- `assets/js/site.js`、`reading.js`、`assets/css/reading.css`：共享阅读体验。
- `topics/`：专题正文；`topics/docker/`：35 课；`topics/_backup/` 不参与当前索引。

修改正文或章节后，同步四语言注册表，并重建搜索索引：

```sh
python3 scripts/build-learning-guides.py
python3 scripts/build-workshop.py
python3 scripts/build-search-index.py
python3 scripts/build-sitemap.py
python3 scripts/check_content_structure.py
python3 scripts/check_static_links.py
python3 scripts/check_translation_parity.py
python3 scripts/check_codex_reference.py
python3 scripts/check-learning-content.py
git diff --check
```

结构检查需要 Node.js；配置专章检查需要 Python 3.11+，默认只使用标准库，完整 JSON Schema 示例验证可选 `--json-schema`（需另备 `jsonschema`）。合并章节时保留旧锚点，避免历史链接失效。新增时效性结论应链接到对应官方来源，并区分发布日期、适用版本和核对日期。

[2026-10-20 Codex / Claude 更新与调研记录](docs/codex-claude-update-2026-10-20.md) · [2026-09-09 重构与内容检视记录](docs/content-review-2026-09-09.md) · [2026-09-10 中文逐页审计](docs/zh-content-audit-2026-09-10.md) · [中文重构记录](docs/zh-content-restructure-2026-09-10.md)。代码许可见 [LICENSE](LICENSE)。


## 章节导航与发布验证（2026-10-21）

首页目录沿用各指南的分组；阅读页提供章节位置、全章目录和可回退的导航历史。详见 [检查记录](docs/navigation-release-audit-2026-10-21.md)。

```sh
# With a local server on port 4173 and Playwright available
node scripts/check_navigation.cjs
node scripts/check-learning-guides.cjs
node scripts/check-workshop.cjs
node scripts/check_language_routes.cjs
node scripts/check_site_layout.cjs
LAYOUT_BROWSER=firefox node scripts/check_site_layout.cjs
LAYOUT_BROWSER=webkit node scripts/check_site_layout.cjs
# After committing: package public files from HEAD
python3 scripts/package_site.py /tmp/ai-knowledge-base.zip
```

2026-12-15 更新 [工具迁移与验收](topics/toolchain-changelog.html#breaking)，新增 [Your dot 完整实战](topics/codex-guide.html#dots)。

2026-10-27：Claude Code 补充已有项目修改流程、任务接续、可下载安全修改练习、技能实作与团队质量门槛；提示方法与项目规则融入具体示例。
