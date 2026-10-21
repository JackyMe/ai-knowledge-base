# 中文内容大盘点与重构记录

日期：2026-09-10
范围：`topics/` 下 52 个中文页面（17 个综合主题 + AI 浏览器专题 + Docker 35 课），多语言页面只做了结构性修复和索引重建，正文校对留到中文冻结后进行。

## 本轮完成

- 建立 `scripts/audit_zh_content.py`，逐页检查 H1/H2、章节 ID、来源链接、超长段落、控制字符、重复标题以及需要人工复核的高变化/绝对化表述，并生成 `docs/zh-content-audit-2026-09-10.md`。
- 清理正文中的不可见控制字符和行尾空格；修正多页 `header` 收尾位置，避免主内容被错误嵌套在顶部栏内。
- 重构 Google AI 页面：增加任务选择、模型评估、缓存账本、结构化输出验收、NotebookLM 问答闭环、资料清单、错误处理和数据治理。
- 重构 Antigravity 页面：补充 Windows 分流、安装后验证、版本敏感命令、最小权限、只读任务和证据式排障。
- 重构 Grok/xAI 页面：补充交付物选择、X Search 证据模板、Bot 上线检查、共享资源边界、Build 安全流程、API 成本账本和错误定位。
- 清理高风险事实：移除未核实的 Claude/图像模型名、上下文固定阈值、固定折扣与效果百分比；将验证码绕过、页面“百分百自愈”、固定缺陷发现率等表述改为测试环境和验证边界。
- 修正 Codex 文档：`brew install --cask codex`、`codex exec --full-auto` 的弃用兼容状态、`approval_policy = "untrusted"` 的迁移说明、浏览器登录态与 `codex mcp-server` 的安全边界。
- 更新 Docker 示例：Python 3.9 改为 3.13；Compose 章节区分旧 `docker-compose` 命令与当前插件；说明 `latest` 不是可复现版本。
- 更新主题注册表、中文入口数量和搜索索引；修复浏览器专题英文入口的语言链接与缺失 `i18n.js`。

## 证据边界

高变化事实按官方资料核对，主要入口包括：

- [Claude Code CLI reference](https://code.claude.com/docs/en/cli-reference)、[Claude Code changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)。
- [OpenAI Codex 文档](https://developers.openai.com/codex) 与 [官方完整文档索引](https://learn.chatgpt.com/docs/llms-full.txt)。
- [Gemini models](https://ai.google.dev/gemini-api/docs/models)、[context caching](https://ai.google.dev/gemini-api/docs/caching)、[structured output](https://ai.google.dev/gemini-api/docs/structured-output)。
- [NotebookLM Help](https://support.google.com/notebooklm/)、[Antigravity CLI install](https://www.antigravity.google/docs/cli/install/)、[xAI X Search](https://docs.x.ai/developers/tools/x-search)。
- [Docker restart policies](https://docs.docker.com/engine/containers/start-containers-automatically/)、[Compose startup order](https://docs.docker.com/compose/how-tos/startup-order/)、[Node.js releases](https://nodejs.org/en/about/previous-releases)。

研究报告中的比例、耗时和效果数字没有继续写成跨平台保证；页面保留研究来源时，需同时说明样本、任务和适用范围。

## 验证结果

- `python3 scripts/audit_zh_content.py`：52 个中文页面进入人工复核队列；控制字符为 0，报告已落盘。
- `python3 scripts/build-search-index.py`：中文索引 278 个章节条目，其他语言索引同步重建。
- `python3 scripts/check_content_structure.py`：18 个主题、278 个中文章节目标，通过唯一 ID、章节覆盖与学习路径检查。
- `python3 scripts/check_static_links.py`：214 个活动 HTML 页面，断链和跨语言链接均为 0。
- `python3 scripts/audit_i18n.py`：四语言结构审计通过；多语言正文尚未进入本轮内容校对。
- `git diff --check` 与 Python 脚本编译检查通过。

## 后续中文维护规则

先冻结中文正文，再按同一章节 ID 和术语表校对英文、日文、韩文。任何模型、价格、额度、命令、权限、上下文窗口或产品状态的更新，都要同时记录适用版本、核对日期、官方链接和实际验证边界。
