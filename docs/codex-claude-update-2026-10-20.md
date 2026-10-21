# Codex / Claude Code 更新与配置研究记录

核对日期：2026-10-20。范围：两份主指南、Codex 配置专章、四语言导航和搜索，以及环境登录页、版本追踪页中直接相关的内容。保留已有章节锚点，未修改个人客户端配置、凭据、提供商、模型、权限或安装版本。

## 产物与覆盖口径

- [Codex 主指南](../topics/codex-guide.html)、[Claude Code 主指南](../topics/claude-code-guide.html)：更新模型选择、安装登录、命令、配置、权限、扩展与工程实践。
- [Codex 指南内的 config.toml 专题](../topics/codex-guide.html#config-auth)：2026-10-21 合并为 7 个专题——配置基础、提供商与地址、认证、示例、模型/权限/扩展、字段速查、排错与来源。原 53 个入口保留为章内锚点或折叠项，旧页面自动跳转。
- 公开参考实际提取 306 条路径/用法，包含表节点、别名、数组元素与解绑语法，并非 306 个独立开关。每条有中文作用/联动、原始类型，以及能从 Schema 确认的默认和条件必需信息。
- Schema 有 103 个顶层键，提供 996 条遍历得到的结构路径；旧 profiles 重复子树不继续展开，完整结构以下载 JSON 为准。内部、实验性和历史字段的存在不代表功能可用。
- 英文、日文、韩文同步关键结论摘要和完整结构清单，明确标注不是中文详细解说的逐项译本。
- 环境登录页的旧字典合并为专章入口，诊断示例不再打印环境变量值或读取凭据文件。

## 关键结论与第一手来源

| 结论 | 官方依据 |
| --- | --- |
| model_provider 选择 ID，name 只显示；内置 ID 不能重定义 | [自定义提供商](https://learn.chatgpt.com/docs/config-file/config-advanced#custom-model-providers) |
| requires_openai_auth=true 走 OpenAI 认证，忽略 env_key | [认证](https://learn.chatgpt.com/docs/auth) |
| 命令 Token 后端不与 env_key、直接 Token、requires_openai_auth 组合 | [高级配置](https://learn.chatgpt.com/docs/config-file/config-advanced) |
| ChatGPT 经网关需要独立的网关鉴权；API 网关另有 Bearer/自定义头/命令路径 | [ChatGPT 网关](https://learn.chatgpt.com/docs/enterprise/sign-in-with-chatgpt-through-a-gateway)、[API 网关](https://learn.chatgpt.com/docs/enterprise/connect-to-a-gateway) |
| 当前 wire_api 只支持 responses；类型不等于所有运行时行为 | [配置参考](https://learn.chatgpt.com/docs/config-file/config-reference) |
| CLI、受信任项目、独立 profile、用户、云端默认、系统、内置是普通默认值优先级；requirements 另外约束 | [基础配置](https://learn.chatgpt.com/docs/config-file/config-basic) |
| 项目层不能改提供商等指定机器/认证键；0.134.0 起 profile 改独立文件 | [项目配置与迁移](https://learn.chatgpt.com/docs/config-file/config-advanced) |
| 新权限方案为 Beta，不与旧沙箱叠加；域名规则需有活动代理 | [Permissions](https://learn.chatgpt.com/docs/permissions) |
| keyring 不可用会失败，auto 可回退文件，ephemeral 仅当前进程 | [凭据存储](https://learn.chatgpt.com/docs/auth#credential-storage) |
| Claude 环境变量优先级按键决定，数组有例外；高权限模式存在来源限制 | [设置](https://code.claude.com/docs/en/settings)、[权限](https://code.claude.com/docs/en/permissions) |
| Claude 认证不止订阅和 Key，桌面/云端不简单继承 CLI 环境与 helper | [认证](https://code.claude.com/docs/en/authentication) |
| 本次官方发布页顶部为 2.1.304（2026-10-19） | [发行说明](https://code.claude.com/docs/en/changelog) |

正文另链接模型、CLI、MCP、Hooks、Skills、子代理、记忆、费用与平台资料。正文中的官方外链都检查了 HTTP 可达性；可达不表示所有示例已实测。

## 快照与版本差异

- [字段与中文说明数据](../assets/data/codex-config-reference-2026-10-20.json)；未声明 Schema default 不等于没有运行时默认。
- [Schema 原始快照](../assets/data/codex-config-schema-2026-10-20.json)，SHA-256：`e9dd16b9d1710e57b020e42da4af6d6606e8f44cb028a2e94196dee3890d9170`。
- 本机只读帮助核对为 `codex-cli 0.163.0`、`Claude Code 2.1.283`，不声称全球最新。
- 实测 `codex --strict-config features list` 返回不支持该组合，因此未将它写成通用校验命令，也没有为此启动模型请求。
- Schema 的 PermissionsToml 只声明 object；Schema 校验不能证明全部权限语义，必须结合 Permissions 文档及目标环境。

## 2026-10-20 首次更新的验证记录

| 检查 | 结果 |
| --- | --- |
| 改动前基线 | 18 主题；中文/英文/韩文 278、日文 282 个章节入口；216 页；本地链接通过 |
| 更新后章节、唯一 ID 与学习路线 | 18 主题；中文/英文/韩文 331、日文 335 个章节入口；通过 |
| 静态链接/资源与语言跳转 | 220 页；0 个失效链接/资源、0 个非预期跨语言跳转 |
| 四语言章节对齐 | 0 个缺失/近空章节 |
| 独立公开参考比对 | 本次官方 Markdown 提取的 306 条路径与存储字段集合相同 |
| 字段与搜索覆盖 | 四语言全部 306 条公开路径均在页面和对应搜索索引中 |
| 配置示例 | 35 个 TOML 代码块通过 tomllib、官方 Draft 7 Schema 和关键互斥/ID 联动检查；JSON 严格解析通过 |
| 浏览器 | Chrome headless 检查四语言锚点和分页、桌面/390px 移动宽度、移动目录、深色模式、首页 requires_openai_auth 搜索；无 JavaScript 异常 |
| 空白检查 | git diff --check 通过 |

离线复核命令：

```sh
python3 scripts/build-search-index.py
python3 scripts/check_content_structure.py
python3 scripts/check_static_links.py
python3 scripts/check_translation_parity.py
python3 scripts/check_codex_reference.py
```

配置检查脚本要求 Python 3.11+，默认仅用标准库。`--reference-markdown /path/config-reference.md` 可比对官方字段；`--json-schema` 在另备 jsonschema 后可校验完整 Schema。本次可选依赖仅放临时目录，没有增加网站依赖。

未验证：真实账号/Key/企业身份、第三方网关连通性、全部 MCP/插件、各 OS 权限执行、每个内部字段的运行行为。未执行软件升级、个人配置修改、提交、推送或发布。


## 2026-10-21 阅读体验修订

- Codex 共 23 个章节，其中 7 个配置专题；中文/英文/韩文全站 284 个章节入口，日文 288 个。章节目录不再混入 27 个 Schema 分页。
- 306 条公开字段以整行卡片呈现，13 个类别默认折叠；支持名称和说明搜索、命中计数、清除和无结果提示。首页搜索可以直接打开字段并展开其所属类别。
- 103 个 Schema 顶层键与 996 条结构路径完整保留在附录，按需展开。原字段数据与 Schema 快照未修改，资料核对日期仍为 2026-10-20。
- Codex / Claude 指南使用独立的阅读样式与增强脚本，减少标题空白；手机顶栏分两行，表格转为带列标签的条目。复制按钮移到代码工具栏，保留代码格式和横向滚动；方向键在代码框内不会误翻章节。
- 原配置页面成为保留锚点的跳转页；内部链接、四语言目录、搜索、站点地图同步更新。

本轮验证：四语言两份指南的全部章节，在 320 / 390 / 768 / 1440px 四种宽度共 672 组检查中，没有页面横向溢出、分页错误或代码工具栏重叠。实际 Chrome 检查了字段搜索/清除/零命中、字段及 Schema 深链接、旧链接跳转、复制文本、键盘方向键、手机目录和首页字段搜索，无 JavaScript 异常。人工查看了桌面字段卡片、手机提供商/命令/字段页、深色认证和示例截图。静态结构、四语言链接、翻译章节对齐及 35 个 TOML 示例检查通过。

此轮只调整文档组织、展示和导航，不新增产品行为结论，也未执行 Git 提交、推送或网站发布。


## 逐页内容层次检查

在章节整合之后，进一步逐页检查并调整 Codex 23 章与 Claude Code 19 章的中文内容。补充每章要点，按语义拆分长段落，按用途拆分长命令表，增加章内导航并修正手机跳转遮挡。全部字段、表格数据和代码示例保持完整。[逐页检查记录](guide-reading-audit-2026-10-21.md)列出 42 个章节的检查结果与验证边界。
