# Codex / Claude Code 学习主题重构

核对日期：2026-10-23（北京时间）。范围：两套中文主题、对应中文目录与搜索索引、阅读交互、资料更新维护机制。

旧版正文整体替换，仅保留公共阅读基础设施、历史锚点兼容和明确标注日期的配置 JSON 快照。两个主题各 28 个单元，按照认知 → 上手 → 方法 → 配置 → 排错 → 实战 → 工具协作 → 自动化组织。每章包含目标、步骤或案例、过关标准、证据类型与来源。官网行为、社区个人经验与本站设计的练习分别标识，不宣称所有示例都已跨平台实测。

## 内容与来源

- Codex 专项：config.toml 作用域、独立 profile、提供商字段与协议、账号切换、设备码登录、工作副本与云端边界。
- Claude Code 专项：settings.json 覆盖与列表合并、设置来源诊断、CLAUDE.md / rules / 自动记忆、会话恢复与文件恢复的区别。
- 共同课程：首次网页交付、任务表达、复现与根因、功能完整性、Figma 与 pen.dev、浏览器验收、双工具审阅、成本比较、批量任务与团队交接。
- 社区案例：Blake Crosley、HumanLayer、shanraisshan 实践仓库、Reddit 用户原文。文章经验仅代表其作者，不包装成普适的官方推荐。

重要事实核对：

| 结论 | 直接来源 | 边界 |
| --- | --- | --- |
| Codex 当前配置覆盖顺序含项目、独立 profile、用户及工作空间默认层 | [Config basics](https://learn.chatgpt.com/docs/config-file/config-basic) | 托管要求与字段限制单独生效 |
| Codex 0.134.0 起 profile 使用独立文件 | [Advanced configuration](https://learn.chatgpt.com/docs/config-file/config-advanced) | 不把旧版嵌套表继续写成推荐 |
| Codex 支持登录状态检查、退出及设备码路径 | [Authentication](https://learn.chatgpt.com/docs/auth) | 设备码受账号与工作空间能力影响 |
| Claude 设置包含列表合并及逐项环境变量规则 | [Settings](https://code.claude.com/docs/en/settings) | /status 显示来源，不等于逐键来源分析 |
| Claude 官方 CHANGELOG 获取时顶部为 2.1.309 | [官方仓库 CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md) | 未注明该条目发布日期，不将核对日冒充发布日期 |
| Figma 提供官方远程 MCP 与客户端集成说明 | [Remote server setup](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/) | 席位、工具清单与组织授权需目标账号验证 |
| pen.dev 外部客户端需正在运行的宿主与目标 .pen 文档 | [AI integration](https://docs.pencil.dev/getting-started/ai-integration) | 不保证旧工具名称仍存在 |

完整来源和章节对应关系见 `content/learning-guides/sources.json` 与两套课程 JSON。

## 维护方式

1. 修改 `content/learning-guides/codex.json` 或 `claude-code.json`。每章保留学习目标、正文、过关标准、来源及稳定 ID。
2. 查询原始来源，确认日期、版本与适用客户端。不要仅把顶部日期改成今天。
3. 运行 `python3 scripts/build-learning-guides.py` 和 `python3 scripts/build-search-index.py`。
4. 运行结构、本地链接、内容契约与浏览器检查。
5. 新课程以中文为准。其他语言仍为 2026-10-20 资料，页面已标注“旧版、未同步”；历史字段参考验证继续覆盖其原有数据。

### 更新检测不等于教程自动更新

`check-guide-sources.py` 比较公开来源内容指纹，生成 JSON 与 Markdown 报告，列出受影响章节。成功获取的来源建立首批指纹；获取失败保留为未知，不写成“未变化”。来源变更也可能是页面结构或导航调整，需要人工或后续 AI 复核。

```sh
# 日常检测：不改基线和课程
python3 scripts/check-guide-sources.py --output /tmp/guide-source-report.json

# 读完变化并确认课程后，才接受新的指纹
python3 scripts/check-guide-sources.py --accept-reviewed
```

本次将原每月创建提醒 issue 的工作流改为每日北京时间 09:00 检测，输出 Actions 摘要与报告附件，不自动发 issue、不修改正文或日期。**这些工作流变更尚在本地；推送至默认分支且 GitHub Actions 启用后才会定时运行。** 本次未推送、发布或修改个人客户端配置。

有一条社区源在直接 HTTP 检测中返回内容过短，已标记无法获取；该原文通过浏览工具阅读，不把自动抓取失败当作内容不变。

## 验证

- 56 个章节契约、来源引用、唯一 ID、JSON / TOML 示例语法通过。
- 全站 220 个 HTML 本地链接和资源检查通过，无缺失目标。
- 四语言注册表与学习路线结构检查通过；中文 298 个章节入口。
- 两套课程、56 章、390 / 768 / 1440 三种宽度，共 168 次布局检查通过。
- 浏览器验证：章节隔离、深链与旧锚点、前进后退、学习进度持久化、手机目录、深色模式、存储拒绝降级、资料过期提醒；无捕获到的页面 JavaScript 错误。
- 已核对桌面与手机截图；复制按钮与代码正文分离。
- 历史配置快照与翻译覆盖检查通过。当前示例仅作语法验证，未在用户真实付费账号、网关、Figma 或 pen.dev 中执行端到端修改。

浏览器检查命令（需 Playwright 和本地 HTTP 服务器）：

```sh
node scripts/check-learning-guides.cjs
```

`CHROME_EXECUTABLE` 可指定已有 Chrome；`SITE_BASE_URL` 可指定本地预览地址。可通过 `GUIDE_REPORT`、`GUIDE_SCREENSHOTS` 输出报告和截图。
