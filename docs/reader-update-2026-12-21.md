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

## 验证边界

本轮覆盖浏览器界面、可下载的本地练习、示例脚本、生成产物和公开文档。浏览器验证使用 macOS 上的 Chromium、Firefox 和 WebKit，宽度包括 320、390、768、1440 像素。独立参考页也在禁用 JavaScript 时走通返回课程的路径。

- Codex CLI 0.179.0、Claude Code 2.1.353 在隔离配置下使用虚构密钥和本机模拟服务。验证供应商配置、出站路径与认证字段，真实模型权限、账单和工具能力需由供应商确认。
- PowerShell 在 macOS 上运行，Windows 相关指令做了解析与本机替代测试。移动端是浏览器视口。没有调用付费模型、录制声音、授权桌面控制、下真实订单或启动生产容器。
- 外链的 HTTP 状态会受站点限制影响。检查分开记录内容变化、未建立基线、抓取失败和已知未变。配置表格的历史快照仍显示原始适用时间。
- 站点地图只含公开正文页。每篇速查从课程生成，正文、入口与主课程双向关联。可访问和结构化数据校验通过无法保证被外部搜索服务收录、排名或引用。

构建顺序、可复制的验收命令和维护位置见 [README](../README.md)。
