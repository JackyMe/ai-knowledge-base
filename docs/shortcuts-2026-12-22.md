# 编程工具速查核验记录

2026 年 12 月 22 日核对。读者可以[从高频操作开始](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html)，也可以直接看[恢复范围](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html?task=undo#compare)、[同键不同用](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html?task=ctrlk#compare)和[同名书排错](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.html#lab)。

## 选取范围与使用路径

本期聚焦会进入项目、编辑器或命令行的编程助手。参考 [Stack Overflow 2026 开发者调查的 AI 数据](https://survey.stackoverflow.co/2026/ai/data)选择开发者常用的工具，并加入提供中文资料和本地开发工作流的 Kimi Code 与 TRAE。没有用投票数为命令排列使用频率。每个工具的五个入门动作是编辑选取，优先考虑初次上手、反复查找和误操作的影响。

- 第一次用，先看“命令输在哪”。在系统终端启动，再在工具的会话里查可用命令。处在桌面端、编辑器、移动端或网页端时，按实际界面筛选。
- 临时查一个问题，直接输命令、按键或任务。卡片同时给操作位置、结果和限制。高影响操作先核对权限和恢复范围。收藏只记录公开条目的标识，可导出 Markdown。
- 跨工具迁移，按任务或组合键对照，尤其注意同一个键可能触发批准、停止或发送。只列出有依据的入口。未列入对照不代表软件不支持类似功能。
- 按原产品名找资料时，[Cursor 公告](https://forum.cursor.com/t/cursor-is-now-grok-build/179623)与[统一版终端说明](https://docs.grok.com/build/whats-new)区分桌面和命令行。旧 Gemini CLI 用户可查[适用人群](https://developers.google.com/gemini-code-assist/docs/deprecations/code-assist-individuals)与[迁移方式](https://antigravity.google/docs/cli/gcli-migration/)。

## 覆盖与验证边界

共 540 条操作，含 53 条系统终端命令、242 条会话输入、186 项按键、39 个界面操作和 20 条任务提示。四语共用操作编号，共有 245 个不同的来源地址，去掉页内定位后为 244 个。网络探测能确认地址是否响应。功能行为另查官方文档、发行说明、源码或可运行的本地版本。

| 工具 | 核对版本或界面 | 条目 | 核验依据与本地范围 |
| --- | --- | ---: | --- |
| [Codex](https://learn.chatgpt.com/docs/cli/slash-commands) | CLI [0.179.0](https://github.com/openai/codex/releases/tag/rust-v0.179.0) | 129 | 隔离终端与本地模拟服务验证帮助、输入队列、撤回、恢复、分支、状态、配置和结构化输出。桌面键位另查[应用快捷键](https://learn.chatgpt.com/docs/reference/commands) |
| [Claude Code](https://code.claude.com/docs/en/commands) | CLI [2.1.355](https://github.com/anthropics/claude-code/releases/tag/v2.1.355) | 132 | macOS ARM64 包签名、版本、主帮助、账号状态帮助、诊断和后台会话帮助。模型、连接器和权限变化按 [2.1.354](https://github.com/anthropics/claude-code/releases/tag/v2.1.354) 的首发说明标注 |
| [Antigravity](https://antigravity.google/docs/cheatsheet/) | CLI [1.6.2](https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/darwin_arm64.json)、App 2.42.0、IDE 2.10.0 | 92 | 在 Apple 芯片 Mac 上核对 CLI 包签名、版本、帮助和服务状态。用无执行组件的样例检查插件配置。按[会话恢复](https://antigravity.google/docs/cli/conversations/)与[多会话视图](https://antigravity.google/docs/cli/agent-view/)核对功能边界 |
| [GitHub Copilot](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference) | [CLI 1.0.129](https://github.com/github/copilot-cli/releases/tag/v1.0.129)、VS Code | 41 | CLI 版本和帮助。编辑器与命令行分开列出 |
| [Grok Build](https://docs.grok.com/build/keyboard-shortcuts) | 统一版 TUI 2.0.25、Agents Window | 41 | 本地版本、检查命令和帮助。另查[桌面键位](https://docs.grok.com/build/agents-window/reference/keyboard-shortcuts) |
| [OpenCode](https://opencode.ai/docs/cli/tui/) | [2.6.6](https://github.com/anomalyco/opencode/releases/tag/v2.6.6) | 32 | 版本、帮助、会话列表与导出参数。快捷键另查[默认映射](https://opencode.ai/docs/cli/keybinds/) |
| [Kimi Code](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/slash-commands.html) | [CLI 2.10.2](https://www.kimi.com/code/docs/en/kimi-code-cli/changelog.html) | 31 | 版本、帮助、诊断、会话和迁移参数。另查[键盘操作](https://www.kimi.com/code/docs/en/kimi-code-cli/reference/keyboard.html) |
| [TRAE](https://docs.trae.cn/cli_about-trae-cli?lang=zh) | IDE、SOLO、中国版 CLI 0.225.0 | 42 | macOS ARM64 包签名、版本和帮助。国际版与中国版、桌面与终端按资料范围区分 |

使用独立工作目录和临时配置。没有登录个人编程助手账号或调用付费模型。模拟服务只验证输入、传输与界面行为。没有在各家正式账号上逐项执行远程连接、云端任务、计费、授权或隐私操作。Windows 默认键位依据官方说明。移动端检查使用浏览器窄屏和模拟触控。

本次复核发现，Mac 的 `agy --version` 已经返回 1.6.2，同机 `agy changelog` 首项仍是 1.6.1。官方网页的 CLI 记录更早。按实际运行版本标注，Agent View 的最低与推荐版本仍按专项文档说明。没有把缺少说明的补丁推断为新功能。

## 经验怎样变成练习

每条保留对应的原始依据。519 条依据产品资料，18 条来自有署名的实践或团队经验，另有 3 条自编操作练习。操作和范例会重写为可核对的任务。

- 把 [Simon Willison 的先跑测试方法](https://simonwillison.net/guides/agentic-engineering-patterns/first-run-the-tests/)和[红绿测试流程](https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/)应用于同名书案例。在页面观察两本一起亮星，下载的 book.cjs 应先失败。仅改变匹配条件，保留原断言，再反转顺序、换一个目标编号复测。
- 从 [Claude Code 团队的实践](https://support.claude.com/en/articles/14554000-claude-code-power-user-tips)提取分工和验收思路。用新会话给原方案找反例时，提供目标与验收条件，让它自行判断。
- 按 [Patricio Navarro 的 Antigravity 项目记录](https://dev.to/gde/what-i-learned-managing-a-full-project-with-antigravity-1ppc)安排独立检查。用三个输入演示清空搜索词与重置分类的区别。
- [Moon Pixels 的 OpenCode 复盘](https://moonpixels.co.uk/blog/how-my-agentic-coding-workflow-changed-in-three-months/)提醒按风险决定确认次数。用是否涉及已有数据迁移来判断何时停下。
- 按 [Florian Strauf 的问题定位流程](https://www.learnedlate.com/writing/how-i-code-today)和[茉卷的 TRAE 项目记录](https://forum.trae.cn/t/topic/73)，分别设计区分观察与推测、交由独立会话复查的练习。

## 本次验收

- 公开地址按去除锚点后的 244 个目标请求。首次连接超时的 11 个大文件改用压缩重试，均能读取。核对了两个转向 GitHub 官方博客的原始经验链接、返回纯版本号的 Grok Build 发布端点，以及 Codex 文档内的快捷键和配置锚点。
- 测试网站搜索时，先验证 4 种语言各 543 组命令和按键输入以及 36 组别名与任务，再从实际首页和课程点击。原先搜 Cursor 命中 Android 数据库游标，现可直接打开对应的编程工具。单独搜索 /resume-codex 也不会再把命令内的产品名误作搜索范围。
- Chromium、Firefox、WebKit 分别检查 264 页、1,056 个视口组合、5,592 次章节布局及 520 次无脚本布局。另测手机宽度下的触控、展开所有条目、浅色与深色、活动日期过期和本地文件直开。下载的练习与仓库文件逐字节对照。
- 用自动无障碍检查抽查首页、工具对照、彩蛋、练习和两个命令专题等 9 个界面。修复分页后文档一级标题缺失和滚动表格名称重复。自动抽查不能覆盖读屏软件与具体设备的全部体验。

## 如何持续核对

1. 在 `content/shortcuts/<工具>.json` 更新来源与对应条目。版本号、功能引入时间和本地测试时间分开记录。保留已有 `id`。快速查找、主题内搜索、收藏与单条链接共用这些标识。
2. 核对 `scripts/shortcut_data.py` 的对照项目和 `content/shortcuts/ui/` 下的本地化说明。命令位置、前提、可能副作用和如何恢复都需要检查。限时入口用 UTC 日期标记，示例见 [Claude Code 终端伙伴](https://code.claude.com/docs/en/buddy)。日期结束后在有脚本的页面显示归档提示，静态页保留原始活动窗口。
3. 运行 `scripts/check-guide-sources.py`。已有检测流程现在能在 JSON 报告中列出受影响的速查条目，Markdown 摘要会合并过长的列表。网络错误单列。核实差异后才接受相应来源的指纹，不能用指纹代替内容判断。
4. 依照 [README](../README.md) 执行构建和验证。离线测试逐项检查数据、命令搜索、来源、四语条目、同键冲突和练习。浏览器测试覆盖课程入口、过滤、返回、收藏、复制、下载、禁用存储与无脚本阅读。核对登录后功能仍需具备相应账号、地区、套餐与组织授权。
