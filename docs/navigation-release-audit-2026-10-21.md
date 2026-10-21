# 全站章节与交互检查 · 2026-10-21

## 本次调整

- **章节层次**：Claude 的 19 章划分为入门、扩展实践、配置安全、排错参考四组；Codex 保留 23 章与 7 个配置专题。首页目录使用指南分组，并显示连续编号。
- **阅读定位**：所有使用共享分页脚本的指南增加章节位置与可展开的全章目录；当前章节同步高亮。
- **导航历史**：章节切换写入独立历史记录；浏览器前进、后退和外部锚点均恢复对应章节。配置字段深层链接仍能展开折叠父级。
- **搜索体验**：首页搜索词与分类保存到 URL，打开结果后返回可恢复；章节筛选显示空结果；快速跳转支持选中状态与焦点恢复。
- **键盘边界**：输入框、链接、按钮、代码和表格内的方向键不误触翻章。
- **布局修复**：修复 17 个页面顶栏标签缺失或闭合位置错误；两个浏览器指南补齐共享阅读资源。统一手机顶栏，修正长文本、代码、网格和对比区撑宽页面的问题。
- **发布包**：从已提交的 HEAD 提取公开页面与 assets，排除本地凭据、IDE 配置、工作目录和备份；写入 site-version.json，供线上比对提交号。

## 验证证据

| 检查 | 覆盖 | 结果 |
|---|---|---|
| 全站浏览器渲染 | 220 HTML，390 / 1440 px，440 页面视口，2,178 次章节视口 | 无页面横向溢出、顶栏控件越界或 JS 报错 |
| Codex / Claude 回归 | 四语言，320 / 390 / 768 / 1440 px，共 672 次章节视口 | 分页、代码工具栏、移动表格通过 |
| 导航交互 | 四语言历史前进后退、全章目录、搜索返回恢复、筛选空结果、快捷跳转焦点 | 通过 |
| 本章跳转 | 桌面与手机共 70 次 | 标题不被顶栏遮挡，焦点正确 |
| 配置参考 | 306 公开字段、103 schema 根字段、996 结构路径、35 TOML 示例 | 字段覆盖、语法与 Draft 7 校验通过 |
| 静态检查 | 220 HTML，四语言目录、锚点、资源和搜索索引 | 无断链、跨语言泄漏或结构审计问题 |

全站数字来自自动化逐页渲染与尺寸检查，不表示人工阅读了每一页的全部正文。Codex / Claude 的逐章可读性检查见 [指南检查记录](guide-reading-audit-2026-10-21.md)。本次不重新宣称所有外部产品信息均已核实至 10 月 21 日；正文仍保留各自来源日期与版本边界。

## 可复现检查

启动静态服务器后，运行：

```sh
python3 scripts/check_content_structure.py
python3 scripts/check_static_links.py
python3 scripts/check_translation_parity.py
python3 scripts/check_codex_reference.py
python3 scripts/deep_audit.py
node scripts/check_navigation.cjs
node scripts/check_site_layout.cjs
```

浏览器脚本需要已有 Playwright；可通过 NODE_PATH 指向现成安装，通过 CHROME_EXECUTABLE 指定 Chrome。SITE_BASE_URL 默认 http://127.0.0.1:4173。

## 提交与发布

本记录描述发布前验收。发布后以 GitHub main 提交号、Netlify Published 状态以及线上 site-version.json 的 commit 一致为准，不能将本地通过检查等同于已经上线。
