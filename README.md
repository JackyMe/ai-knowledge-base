# AI 知识库

聚合 AI 使用方法、编程工具、设计创作和工程基础的静态知识网站，提供中文、英文、日文、韩文四种语言。

[在线网站](https://aidoc-zq.netlify.app) · [English](README.en.md)

## 内容与使用

6 类目录、18 个主题、每种语言 55 个 HTML 文件（含 1 个旧配置地址的跳转页）；中文 284 个章节入口，英文/韩文 284 个、日文 288 个（含日文补充检查章节）。其中 Docker 包含 35 课。首页支持主题筛选、章节展开、全文搜索、快捷键与继续阅读；文章提供目录、分页、深色模式和可滚动表格。

| 分类 | 主题 |
| --- | --- |
| AI 入门与方法 | AI 入门、提示词与上下文、能力拓展 |
| 编程工具与模型 | Claude Code、Codex、Google AI、Antigravity、Grok |
| 设计与创作 | Pencil 文档、Pencil × Claude Code、UI 协作、GPT 图像 |
| 问题排查 | 环境与登录、Android Crash / ANR |
| 工程基础 | 服务器与网络、Docker |
| 更新日志 | 官方更新入口、参数变化、升级检查 |

本次 Codex / Claude Code 更新核对至 2026-10-20。[Codex 指南中的 7 个配置专题](topics/codex-guide.html#config-auth)提供 306 条可搜索的公开配置说明与折叠的 Schema 结构索引；英文、日文、韩文同步关键结论和结构清单，详细解析以中文为准。2026-10-21 完成章节整合与阅读排版修订：Codex / Claude 手机表格按条目显示，代码复制按钮与代码内容分离。

内容包括官方资料摘要和方法示例。产品版本、费用与账号权限应以相应官方页面和实际环境为准；不能把示例视为所有环境都已实测。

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
python3 scripts/build-search-index.py
python3 scripts/check_content_structure.py
python3 scripts/check_static_links.py
python3 scripts/check_codex_reference.py
git diff --check
```

结构检查需要 Node.js；配置专章检查需要 Python 3.11+，默认只使用标准库，完整 JSON Schema 示例验证可选 `--json-schema`（需另备 `jsonschema`）。合并章节时保留旧锚点，避免历史链接失效。新增时效性结论应链接到对应官方来源，并区分发布日期、适用版本和核对日期。

[2026-10-20 Codex / Claude 更新与调研记录](docs/codex-claude-update-2026-10-20.md) · [2026-09-09 重构与内容检视记录](docs/content-review-2026-09-09.md) · [2026-09-10 中文逐页审计](docs/zh-content-audit-2026-09-10.md) · [中文重构记录](docs/zh-content-restructure-2026-09-10.md)。代码许可见 [LICENSE](LICENSE)。


## 章节导航与发布验证（2026-10-21）

首页目录沿用各指南的分组；阅读页提供章节位置、全章目录和可回退的导航历史。详见 [检查记录](docs/navigation-release-audit-2026-10-21.md)。

```sh
# With a local server on port 4173 and Playwright available
node scripts/check_navigation.cjs
node scripts/check_site_layout.cjs
# After committing: package public files from HEAD
python3 scripts/package_site.py /tmp/ai-knowledge-base.zip
```
