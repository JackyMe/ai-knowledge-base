# 从一次提问到可以复核的结果

2026 年 12 月 21 日 · 本轮对照版本为 `c730a57`。以下记录用于维护课程，网页里的例子可独立完成。

## 读者会在哪一步卡住

| 实际操作 | 改动前 | 改动后 |
| --- | --- | --- |
| “如何把 Figma 交给 Codex” | 首条结果打开 Your dot | 直接进入 Figma 设计交付 |
| “刚装了 Codex，命令找不到” | 首条结果查账号 | 首条结果查安装、程序路径和版本 |
| “Claude Code 最佳实践” | 首条结果查凭据 | 进入一线开发者方法与反例 |
| 输入 `skydrive` | 没有专章 | 进入 Skydive 桌面控制，并能对照任务语音、CLI 和听写 |
| 390 像素宽的手机阅读 | Claude 换号、Codex 模型切换的正文分别从约 733、1029 像素处开始 | 两章分别在距顶部约 300 像素处进入正文 |
| 从报名数据到报告 | 首页提示做 7 行小样本，主项目换用 54 行 | 首页直达主表，小样本作为另一个练习。54 → 53 → 51 → 50 的每一步都能对照 |
| 课程里遇到长表和图 | 部分表格把一行拆成几个独立行。外部脚本不可用时有的图只显示源码 | 校正 29 张表格的行列关系。69 张 Docker 图可在本地离线阅读 |
| 读到一半回首页 | 只看到上一次打开的页面 | 可以收藏、标记完成和继续下一步。站内链接仍可不带学习路线单独打开 |

首屏距离用相同的 Chromium、390 × 844 视口、默认字号及减少动态效果模式，测量正文容器顶端。搜索题来自本次走查，用于回归测试，不能推断真实访问者的成功率。

## 哪些资料改变了教程

- [OpenAI 的 Skydive 帮助](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) 和 [CLI 语音命令](https://learn.chatgpt.com/docs/cli/slash-commands) 对应不同入口。[桌面控制练习](https://jackyme.github.io/ai-knowledge-base/read/codex-skydive.html)先让助手指出控件，再验证一次失败、一次人工重试。限时资格以[试用条款](https://help.openai.com/en/articles/20001753-skydive-holiday-promo)为准。
- [Claude Code 团队实践](https://support.claude.com/en/articles/14554000-claude-code-power-user-tips)和 [Addy Osmani 的需求说明方法](https://addyosmani.com/blog/good-spec/)用于设计第二份检查。先让一个会话写计划，再让另一个会话查找遗漏的约束。
- [Simon Willison 的界面实测方法](https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/)用在同名书删除练习里。保留对照样本，确认新测试能在错误实现上失败。
- [Hamel Husain 与 Antaripa Saha 对评测的分析](https://hamel.dev/blog/posts/benchmarks/)以及 [Anthropic 评估文章](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)启发了[四组购物车记录](https://jackyme.github.io/ai-knowledge-base/topics/field-guide.html#grade)。只看最终数量会漏掉越权重试和重复请求。
- [美团技术团队的重构项目](https://tech.meituan.com/2026/05/07/Agent-AI-Coding.html)提供了先用复杂场景校准标准、分批推广的实例。手册把方法缩成旅行杯与阅读清单的两页对照。
- [Jerad Bitner 的设计复盘](https://jeradbitner.com/2026/04/designing-with-pencil-and-claude-code/)用于练习比较布局。先用相同输入检查筛选准确度，再比较切换次数和时间。
- [Google 搜索的生成式 AI 指南](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)、[本地化版本说明](https://developers.google.com/search/docs/specialty/international/localized-versions)和 [OpenAI 爬虫说明](https://developers.openai.com/api/docs/bots)用于核对静态可读性和语言归属。没有修改站点抓取或训练偏好。

以上练习与模拟输入由本站设计。作者没有为本站样本提供跑分或可靠性保证。

## 查资料、改配置与恢复现场

- [论文核查练习](https://jackyme.github.io/ai-knowledge-base/topics/ai-leverage-guide.html#research--paper)把辅助练习和独立考试分开读。对照 [Bastani 等人的论文摘要](https://pubmed.ncbi.nlm.nih.gov/40560616/)与[期刊更正](https://doi.org/10.1073/pnas.2518204122)，确认作者单位的更正是否改变结果。再用三份虚构材料练习识别重复来源、相对变化和百分点。
- [Codex 公开配置参考](https://learn.chatgpt.com/docs/config-file/config-reference)在 12 月 21 日列出 341 项。四语说明按实际用途分成 13 组。与 10 月 20 日对照，多列 41 项、少列 6 项。保留了原有 306 个字段编号。文档变化和功能上线日期分别判断。
- 本机对照 [CLI 0.179.0 配置结构](https://github.com/openai/codex/blob/rust-v0.179.0/codex-rs/core/config.schema.json)，验证了带 96 列宽度的独立配置能加载。写成字符串或拼错字段，均在发送模型请求前出错。[认证优先级](https://learn.chatgpt.com/docs/auth)也影响换账号后的用量来源。
- [阿里云百炼](https://help.aliyun.com/zh/model-studio/codex)的 Token Plan 和按量计费可走 Responses。旧 Coding Plan 的 Chat Completions 示例要求 0.93.0 或更早。本机模拟服务收到两套新配置分别使用对应环境变量，均访问预期的 Responses 路径。
- [Claude Code 设置](https://code.claude.com/docs/en/settings)用一个不改变权限的显示选项练习配置合并。另补[会话内调整推理强度](https://code.claude.com/docs/en/model-config#adjust-effort-level)和[只停止一项委派工作](https://learn.chatgpt.com/docs/dots/controls#stop-work)。
- 在练习已渲染、脚本尚未加载时尝试提交，原生表单曾导航到 `?run-0=pass` 并丢失选择。现仅在评分逻辑就绪后允许提交。断网仍能查看每条解析。四语办公项目保留计算式、两图和 11 道题的答案。
- 手机端 320 像素宽度关闭脚本时，初次走查发现 19 个横向溢出的页面。表格现在可独立滚动。三种浏览器分别检查展开前、展开后的整页宽度。语言切换优先保留对应小节，没有对应示例时返回所属章节。

## 发布前自检

| 检查 | 结果 |
| --- | --- |
| 页面和站内链接 | 260 个 HTML 文件，未发现断链、缺失的目标或重复 ID。252 个可索引页面组成 63 组四语地址 |
| 浏览器阅读 | 3 种引擎 × 4 档宽度，共 3,120 次页面布局检查、16,776 次章节切换。另做 1,536 次禁用脚本的窄屏检查 |
| 学习路线和搜索 | 每个引擎走完四语的 8 条路线，合计 96 次。每个引擎验证 66 个中文站查询与 24 个其他语言查询的首条结果 |
| 小节与旧链接 | 11,619 个跨语言跳转目标。原有 3,767 个课程和速查锚点仍在原地址。相同编号的不同练习按内容匹配 |
| 代码 | 58 段 TOML 通过 0.179.0 结构校验。133 段 shell 在 Bash、Zsh 下解析，31 段 PowerShell 在 macOS 上解析。语法通过不代表每条命令都已执行 |
| 无障碍 | 使用 axe-core 抽查 112 个入口的亮色桌面与暗色窄屏状态，另查 88 个场景。自动规则未报错，不能代替真实辅助技术使用者的体验 |
| 来源 | 维护清单含 125 个来源，其中 27 个作为重大变化优先核查。单列稳定版、预发布、时效条款、配置表差异与模型示例。不以网页抓取成功或指纹未变推断实操通过 |

## 验证边界

本轮覆盖浏览器界面、可下载的本地练习、示例脚本、生成产物和公开文档。浏览器验证使用 macOS 上的 Chromium、Firefox 和 WebKit，宽度包括 320、390、768、1440 像素。独立参考页也在禁用 JavaScript 时走通返回课程的路径。

- Codex CLI 0.179.0、Claude Code 2.1.353 在隔离配置下使用虚构密钥和本机模拟服务。验证供应商配置、出站路径与认证字段，真实模型权限、账单和工具能力需由供应商确认。
- PowerShell 在 macOS 上运行，Windows 相关指令做了解析与本机替代测试。移动端是浏览器视口。没有调用付费模型、录制声音、授权桌面控制、下真实订单或启动生产容器。
- 外链的 HTTP 状态会受站点限制影响。检查分开记录内容变化、未建立基线、抓取失败和已知未变。配置表格的历史快照仍显示原始适用时间。
- 站点地图只含公开正文页。每篇速查从课程生成，正文、入口与主课程双向关联。外部搜索服务自行决定收录、排名与引用，站内校验无法保证这些结果。

构建顺序、可复制的验收命令和维护位置见 [README](../README.md)。
