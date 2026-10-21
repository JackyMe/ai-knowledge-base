# 中文内容审计（2026-09-10）

> 范围：52 个中文页面（含 Docker 35 课）。本报告是审计队列，不把规则命中直接当作事实错误；高变化结论须回到页面中的一手来源逐项核验。

## 统一验收标准

- 每页有一个清晰 H1，章节顺序围绕目标、概念、操作、验证、边界和延伸阅读展开。
- 高变化事实标明适用产品/版本与核对日期，优先链接官方文档；价格、额度、模型名和权限不写成永久承诺。
- 每个实战例子给出输入、动作、预期输出和失败时的排查路径；示例与实测结果分开。
- 长段落拆成可扫描的段落、表格或步骤；术语首次出现时给出中文解释和英文原名。
- 规则命中项须人工复核，不能仅靠关键词扫描决定删除或保留。

## 统计

- 页面总数：52；需要人工复核：52。
- 含来源链接页面：52；含控制字符页面：3。

## 逐页结果

| 页面 | 正文字数 | H1 | H2 | section | 来源链接 | 最长段落 | 需处理 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `topics/ai-capability-expansion.html` | 34620 | 1 | 8 | 8 | 17 | 482 | 存在超长段落；风险词=第一、保证、100%、全部、实测、绝不、一定 |
| `topics/android-crash-anr.html` | 48670 | 1 | 12 | 12 | 50 | 306 | 含控制字符；风险词=第一、必然、保证、100%、全部、一定 |
| `topics/docker/01-intro.html` | 16813 | 1 | 1 | 0 | 1 | 152 | H2 过少=1；风险词=第一、保证、100%、全部、绝不 |
| `topics/docker/02-what-is-docker.html` | 16721 | 1 | 0 | 0 | 1 | 126 | H2 过少=0；风险词=第一、100%、绝不 |
| `topics/docker/03-vm-vs-container.html` | 16516 | 1 | 0 | 0 | 1 | 163 | H2 过少=0；风险词=第一、保证、100%、绝不、一定 |
| `topics/docker/04-core-components.html` | 16593 | 1 | 0 | 0 | 1 | 186 | H2 过少=0；风险词=第一、100%、绝不 |
| `topics/docker/05-windows-setup.html` | 16568 | 1 | 0 | 0 | 1 | 223 | H2 过少=0；风险词=第一、100%、全部、绝不 |
| `topics/docker/06-mac-linux-setup.html` | 17451 | 1 | 2 | 0 | 2 | 147 | H2 过少=2；风险词=第一、100%、绝不、一定 |
| `topics/docker/16-dockerfile-syntax.html` | 17183 | 1 | 2 | 0 | 1 | 199 | H2 过少=2；风险词=第一、100%、绝不、永远 |
| `topics/env-auth-clinic.html` | 54214 | 1 | 14 | 14 | 79 | 481 | 存在超长段落；风险词=第一、必然、保证、100%、90%、全部、实测、绝不、一定、永远 |
| `topics/pencil-claude-code-best-practices.html` | 28225 | 1 | 10 | 10 | 80 | 341 | 含控制字符；风险词=第一、无限、100%、全部、实测、绝不、永远 |
| `topics/pencil-docs-zh.html` | 35291 | 1 | 18 | 17 | 35 | 267 | 含控制字符；风险词=最强、第一、保证、无限、100%、全部 |
| `topics/ai-browser-computer-use.html` | 30457 | 1 | 18 | 18 | 21 | 214 | 风险词=第一、无限、100%、90%、全部、绝不、永远；漂移词=2026 年下半年、2026.09 最新 |
| `topics/ai-leverage-guide.html` | 21493 | 1 | 12 | 12 | 36 | 193 | 风险词=第一、100%、全部、实测、永远 |
| `topics/ai-ui-design-collab.html` | 43085 | 1 | 13 | 13 | 48 | 306 | 风险词=最强、第一、必然、100%、全部、绝不、永远 |
| `topics/antigravity-usage.html` | 9277 | 1 | 8 | 8 | 9 | 120 | 风险词=100% |
| `topics/claude-code-guide.html` | 48193 | 1 | 19 | 19 | 64 | 279 | 风险词=第一、必然、保证、无限、100%、90%、全部、实测、绝不 |
| `topics/codex-guide.html` | 25324 | 1 | 17 | 17 | 11 | 152 | 风险词=第一、必然、保证、100%、90%、实测、永远 |
| `topics/docker/07-registry-mirror.html` | 17085 | 1 | 4 | 0 | 12 | 141 | 风险词=第一、100%、绝不、一定 |
| `topics/docker/08-hello-world.html` | 17811 | 1 | 3 | 0 | 1 | 128 | 风险词=第一、100%、绝不、永远 |
| `topics/docker/09-run-detached.html` | 16907 | 1 | 3 | 0 | 5 | 146 | 风险词=第一、100%、绝不 |
| `topics/docker/10-lifecycle-cmds.html` | 16832 | 1 | 3 | 0 | 1 | 244 | 风险词=第一、无限、100%、绝不 |
| `topics/docker/11-exec-into.html` | 17171 | 1 | 5 | 0 | 1 | 198 | 风险词=第一、100%、绝不、永远 |
| `topics/docker/12-logs-detective.html` | 16644 | 1 | 4 | 0 | 1 | 136 | 风险词=第一、100%、绝不、一定 |
| `topics/docker/13-resource-limits.html` | 16765 | 1 | 4 | 0 | 1 | 180 | 风险词=第一、无限、100%、全部、绝不 |
| `topics/docker/14-healthcheck.html` | 16744 | 1 | 4 | 0 | 2 | 138 | 风险词=第一、100%、绝不 |
| `topics/docker/15-why-dockerfile.html` | 16651 | 1 | 4 | 0 | 1 | 169 | 风险词=第一、100%、绝不 |
| `topics/docker/17-dockerignore.html` | 16344 | 1 | 4 | 0 | 1 | 161 | 风险词=第一、100%、绝不 |
| `topics/docker/18-build-practice.html` | 16989 | 1 | 5 | 0 | 4 | 85 | 风险词=第一、100%、绝不 |
| `topics/docker/19-layer-caching.html` | 16587 | 1 | 4 | 0 | 1 | 172 | 风险词=第一、100%、全部、绝不 |
| `topics/docker/20-frontend-deploy.html` | 16942 | 1 | 3 | 0 | 2 | 115 | 风险词=第一、100%、绝不 |
| `topics/docker/21-multi-stage.html` | 17047 | 1 | 4 | 0 | 1 | 116 | 风险词=第一、100%、绝不 |
| `topics/docker/22-ephemeral-data.html` | 16437 | 1 | 4 | 0 | 1 | 124 | 风险词=第一、100%、绝不、永远 |
| `topics/docker/23-volumes.html` | 16693 | 1 | 4 | 0 | 1 | 145 | 风险词=第一、100%、绝不、永远 |
| `topics/docker/24-bind-mounts.html` | 16663 | 1 | 4 | 0 | 1 | 185 | 风险词=第一、100%、绝不 |
| `topics/docker/25-volume-backup.html` | 16701 | 1 | 4 | 0 | 1 | 141 | 风险词=第一、100%、绝不 |
| `topics/docker/26-network-types.html` | 17596 | 1 | 5 | 0 | 1 | 118 | 风险词=第一、必然、100%、绝不、永远 |
| `topics/docker/27-container-network.html` | 16879 | 1 | 4 | 0 | 1 | 101 | 风险词=第一、100%、绝不、一定、永远 |
| `topics/docker/28-why-compose.html` | 16559 | 1 | 4 | 0 | 1 | 104 | 风险词=第一、100%、全部、绝不 |
| `topics/docker/29-yaml-syntax.html` | 15755 | 1 | 4 | 0 | 1 | 94 | 风险词=第一、100%、绝不 |
| `topics/docker/30-compose-up-part1.html` | 16534 | 1 | 4 | 0 | 2 | 120 | 风险词=第一、保证、100%、绝不 |
| `topics/docker/31-compose-up-part2.html` | 17850 | 1 | 4 | 0 | 1 | 97 | 风险词=第一、100%、绝不 |
| `topics/docker/32-env-security.html` | 16554 | 1 | 4 | 0 | 1 | 182 | 风险词=第一、100%、绝不、永远 |
| `topics/docker/33-system-prune.html` | 16545 | 1 | 3 | 0 | 1 | 138 | 风险词=第一、100%、全部、绝不 |
| `topics/docker/34-production-root.html` | 16450 | 1 | 4 | 0 | 1 | 151 | 风险词=第一、100%、绝不、一定 |
| `topics/docker/35-cicd-concept.html` | 16753 | 1 | 5 | 0 | 2 | 113 | 风险词=第一、100%、全部、绝不、永远 |
| `topics/google-ai-ecosystem.html` | 9383 | 1 | 11 | 11 | 7 | 160 | 风险词=保证、无限、100%、全部 |
| `topics/gpt-image-guide.html` | 21947 | 1 | 13 | 13 | 12 | 106 | 风险词=最强、第一、保证、无限、100%、全部、一定 |
| `topics/grok-ecosystem-guide.html` | 11035 | 1 | 16 | 16 | 13 | 117 | 风险词=第一、保证、无限、100%、一定 |
| `topics/ops-basics.html` | 41114 | 1 | 34 | 34 | 73 | 199 | 风险词=最强、第一、保证、无限、100%、全部、实测、绝不、一定、永远 |
| `topics/prompt-context-engineering.html` | 37558 | 1 | 17 | 17 | 59 | 329 | 风险词=第一、保证、100%、90%、全部、实测、永远 |
| `topics/toolchain-changelog.html` | 9865 | 1 | 4 | 4 | 6 | 166 | 风险词=100% |
