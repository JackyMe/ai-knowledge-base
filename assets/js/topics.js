/* ============================================================
   AI 知识库 · 主题注册表(唯一数据源)
   新增主题三步:
   1. 把主题 HTML 放进 topics/(引用 ../assets/css/site.css 与
      ../assets/js/site.js 即自动获得全站统一交互)
   2. 在下方 TOPICS 追加一个对象
   3. 完成 —— 首页卡片、章节快链、全站搜索自动生效
   ============================================================ */
/* ------------------------------------------------------------
   精选外部学习站(在精不在多):首页「精选学习站」区块 + 全站搜索共用。
   featured: true 的条目置顶通栏突出显示。
   ------------------------------------------------------------ */
const LEARN = [
  {"href": "https://learn.chatgpt.com/training/walkthroughs/create-slides-and-docs", "tag": "OpenAI", "title": "写文档与幻灯片", "desc": "把会议材料整理成文档和演示稿，检查结构与可编辑性。"},
  {"href": "https://analysisfunction.civilservice.gov.uk/policy-store/charts-a-checklist/", "tag": "Government Analysis Function", "title": "图表验收清单", "desc": "核对单位、坐标、配色、标签和替代文本，避免图表误导读者。"},
  {"href": "https://www.anthropic.com/research/demystifying-evals-for-ai-agents", "tag": "Anthropic", "title": "怎样评估 AI 助手", "desc": "选择有代表性的任务，用实际结果检查工具调用和交付质量。"},

  {
    href: "https://coding.stormzhang.ai/", icon: "🎓", tag: "中文 · 系统教程", color: "#f59e0b", featured: true,
    title: "AI 编程指南 · stormzhang",
    desc: "从安装、登录到第一个编程任务的中文分步教程。",
    links: [
      { label: "GitHub 仓库", href: "https://github.com/stormzhang/ai-coding-guide" }
    ]
  },
  {
    href: "https://code.claude.com/docs", icon: "📖", tag: "官方 · 产品文档", color: "#d9634a",
    title: "Claude Code 官方文档",
    desc: "按场景查找安装、权限、项目记忆与自动化配置。",
    links: [ { label: "Best Practices →", href: "https://code.claude.com/docs/en/best-practices" } ]
  },
  {
    href: "https://learn.chatgpt.com/docs/cli", icon: "📗", tag: "官方 · 产品文档", color: "#0d9373",
    title: "Codex 官方文档",
    desc: "按使用入口查命令、配置层级和认证方式。",
    links: [ { label: "Best Practices →", href: "https://learn.chatgpt.com/guides/best-practices" } ]
  },
  {
    href: "https://codexguide.io/paths", icon: "🚀", tag: "实战 · 系统教程", color: "#10b981",
    title: "CodexGuide 实战指南",
    desc: "按目标选择练习，涵盖长任务、工具选择与浏览器验收。",
    links: [ { label: "学习路线 →", href: "https://codexguide.io/paths" } ]
  },
  {
    href: "https://blakecrosley.com/guides/claude-code", icon: "🧭", tag: "英文 · 实战通关", color: "#6366f1",
    title: "Blake Crosley Guides",
    desc: "作者分享 Claude Code 和 Codex 的项目规则、工具接入与任务经验。",
    links: [ { label: "Codex 篇 →", href: "https://blakecrosley.com/guides/codex" } ]
  },
  {
    href: "https://github.com/hesreallyhim/awesome-claude-code", icon: "⭐", tag: "资源枢纽", color: "#64748b",
    title: "awesome-claude-code",
    desc: "按用途筛选社区工作流。采用前先核对权限、来源与维护状态。"
  }
];

/* ------------------------------------------------------------
   学习路径:把主题串成课程表,首页「学习路径」区块渲染。
   step 可用 ext: true 标记外站。
   ------------------------------------------------------------ */
const PATHS = [
  {
    "id": "start",
    "title": "第一次用 AI",
    "desc": "写一份阅读分享会通知，分清提议、决定和待定事项。",
    "steps": [
      {
        "href": "topics/ai-leverage-guide.html#map",
        "label": "整理会议记录",
        "note": "从 5 句话找出改期决定"
      },
      {
        "href": "topics/prompt-context-engineering.html#overview",
        "label": "改好提示词",
        "note": "比较两轮回答"
      },
      {
        "href": "topics/ai-leverage-guide.html#writing",
        "label": "写给报名者",
        "note": "删去内部讨论"
      },
      {
        "href": "topics/ai-leverage-guide.html#principles",
        "label": "纠正错误",
        "note": "核对未确认的 203 室"
      },
      {
        "href": "topics/ai-leverage-guide.html#cases",
        "label": "更新通知",
        "note": "确认 305 室，复算余位"
      }
    ]
  },
  {
    "id": "report",
    "title": "数据与汇报",
    "desc": "把 54 条报名记录做成一份可核对的三页汇报。",
    "steps": [
      {
        "href": "topics/workshop.html#clean",
        "label": "清洗原表",
        "note": "从 54 条核到 50 条"
      },
      {
        "href": "topics/workshop.html#metrics",
        "label": "复算到场率",
        "note": "比较 56% 和 65%"
      },
      {
        "href": "topics/workshop.html#feedback",
        "label": "解读反馈",
        "note": "4 份反馈，5 次提及"
      },
      {
        "href": "topics/workshop.html#charts",
        "label": "画对图表",
        "note": "区分人数和比例"
      },
      {
        "href": "topics/workshop.html#slides",
        "label": "写三页汇报",
        "note": "结论、证据、行动"
      },
      {
        "href": "topics/workshop.html#review",
        "label": "交付前复审",
        "note": "核对三个判断并下载"
      }
    ]
  },
  {
    "id": "research",
    "title": "资料核查",
    "desc": "用三份相互冲突的材料，做出能追溯来源的任务看板。",
    "steps": [
      {
        "href": "topics/google-ai-ecosystem.html#intro",
        "label": "读三份记录",
        "note": "草案、变更和建议"
      },
      {
        "href": "topics/google-ai-ecosystem.html#ch2-2",
        "label": "整理来源",
        "note": "保留日期和状态"
      },
      {
        "href": "topics/google-ai-ecosystem.html#ch2-1",
        "label": "核对引用",
        "note": "追溯改期证据"
      },
      {
        "href": "topics/google-ai-ecosystem.html#ch5-1",
        "label": "试用看板",
        "note": "补一份决议，只更新一项"
      }
    ]
  },
  {
    "id": "code",
    "title": "做一个网页",
    "desc": "做一个刷新后还能用、同名书也不会删错的阅读清单。",
    "steps": [
      {
        "href": "topics/codex-guide.html#setup",
        "label": "准备目录",
        "note": "确认工作位置"
      },
      {
        "href": "topics/codex-guide.html#first-task",
        "label": "做出第一版",
        "note": "打开和保存书目"
      },
      {
        "href": "topics/codex-guide.html#feature-workflow",
        "label": "添加筛选",
        "note": "只看没读过的书"
      },
      {
        "href": "topics/codex-guide.html#bug-workflow",
        "label": "复现误删",
        "note": "按记录 ID 找原因"
      },
      {
        "href": "topics/codex-guide.html#tool-stack",
        "label": "浏览器验收",
        "note": "删除、刷新、窄屏复测"
      }
    ]
  },
  {
    "id": "design",
    "title": "设计与创作",
    "desc": "把旅行杯商品页从视觉稿做到可以反复验收的交互。",
    "steps": [
      {
        "href": "topics/ai-ui-design-collab.html#cases",
        "label": "试用商品页",
        "note": "模拟一次加购"
      },
      {
        "href": "topics/gpt-image-guide.html#scenarios",
        "label": "准备商品图",
        "note": "分离图片与文字"
      },
      {
        "href": "topics/pencil-docs-zh.html#components",
        "label": "复用按钮",
        "note": "区分实例和组件"
      },
      {
        "href": "topics/ai-ui-design-collab.html#ios-web",
        "label": "查看网页实现",
        "note": "对照状态和事件"
      },
      {
        "href": "topics/ai-ui-design-collab.html#verify",
        "label": "检查交互",
        "note": "连点、重试和缺货"
      }
    ]
  },
  {
    "id": "fix",
    "title": "排错与恢复",
    "desc": "在原来报错的地方找到第一处差异，再做可撤销的修复。",
    "steps": [
      {
        "href": "topics/env-auth-clinic.html#overview",
        "label": "定位症状",
        "note": "保留第一条错误"
      },
      {
        "href": "topics/env-auth-clinic.html#diagnose",
        "label": "核对环境",
        "note": "查路径和实际版本"
      },
      {
        "href": "topics/env-auth-clinic.html#cases",
        "label": "排除误判",
        "note": "找一个相反的证据"
      },
      {
        "href": "topics/env-auth-clinic.html#reset",
        "label": "恢复并验证",
        "note": "只还原最后一次改动"
      }
    ]
  },
  {
    "id": "ship",
    "title": "发布与回退",
    "desc": "在本地发布一张活动公告，亲自验证版本切换和回退。",
    "steps": [
      {
        "href": "topics/ops-basics.html#intro",
        "label": "改一份公告",
        "note": "v1 改为 v2，时间改为 15:30"
      },
      {
        "href": "topics/ai-browser-computer-use.html#production-sops",
        "label": "验收网页",
        "note": "版本、时间、入场指引"
      },
      {
        "href": "topics/ops-basics.html#stage4",
        "label": "模拟发布",
        "note": "替换预览后恢复旧版"
      },
      {
        "href": "topics/ops-basics.html#stage5",
        "label": "定位版本差异",
        "note": "区分工作稿与预览"
      }
    ]
  },
  {
    "id": "practice",
    "title": "一线实践",
    "desc": "用购物车的失败重试，练习从提需求到判断 AI 是否做对。",
    "steps": [
      {
        "href": "topics/field-guide.html#roles",
        "label": "确定分工",
        "note": "保留业务决策"
      },
      {
        "href": "topics/field-guide.html#spec",
        "label": "限定改动",
        "note": "写下三类边界"
      },
      {
        "href": "topics/field-guide.html#reproduce",
        "label": "复现失败",
        "note": "对照错误副本"
      },
      {
        "href": "topics/field-guide.html#grade",
        "label": "练习评分",
        "note": "找出 3 个误判"
      },
      {
        "href": "topics/field-guide.html#handoff",
        "label": "交接任务",
        "note": "留下可复测的起点"
      },
      {
        "href": "topics/field-guide.html#reuse",
        "label": "推广方法",
        "note": "换到阅读清单"
      }
    ]
  }
];

const TOPICS = [
  /* shortcuts:start */
  {
    "href": "topics/shortcuts.html",
    "title": "AI 编程速查",
    "desc": "按任务查 Codex、Claude Code、Antigravity 等八款编程工具的命令、快捷键和隐藏技巧。对照撤回、排队和续接的差异，跟做同名书排错练习。",
    "tag": "编程工具与模型",
    "keywords": "命令速查 常用命令 快捷键 隐藏彩蛋 编程助手 keyboard shortcuts commands キーバインド コマンド 단축키 명령어",
    "sections": [
      {
        "id": "codex",
        "label": "Codex"
      },
      {
        "id": "claude-code",
        "label": "Claude Code"
      },
      {
        "id": "antigravity",
        "label": "Antigravity"
      },
      {
        "id": "copilot",
        "label": "GitHub Copilot"
      },
      {
        "id": "grok-build",
        "label": "Grok Build"
      },
      {
        "id": "opencode",
        "label": "OpenCode"
      },
      {
        "id": "kimi",
        "label": "Kimi Code"
      },
      {
        "id": "trae",
        "label": "TRAE"
      }
    ]
  },
  /* shortcuts:end */
  /* field-guide:start */
  {
    "href": "topics/field-guide.html",
    "title": "一线实践手册",
    "desc": "用同一个模拟购物车练习划定范围、复现失败、比较模型和交接工作。每一步都能动手验收。",
    "tag": "AI 入门与方法",
    "keywords": "Addy Osmani Simon Willison Hamel Husain Antaripa Saha Meituan Ethan Mollick TDD",
    "sections": [
      {
        "id": "roles",
        "label": "先分工，再下指令"
      },
      {
        "id": "spec",
        "label": "把一句话改成可验收的需求",
        "quick": true
      },
      {
        "id": "reproduce",
        "label": "亲手复现，再保存一条失败用例"
      },
      {
        "id": "grade",
        "label": "会打分，才能比较模型",
        "quick": true
      },
      {
        "id": "handoff",
        "label": "把中断的位置交给下一个会话",
        "quick": true
      },
      {
        "id": "reuse",
        "label": "从一个样板推广到多个项目"
      }
    ]
  },
  /* field-guide:end */
  /* workshop:start */
  {
    "href": "topics/workshop.html",
    "title": "AI 办公与学习实战",
    "desc": "从原始材料到可核查的报告。练习表格清洗、调研、邮件、PPT 和错题复习。",
    "tag": "办公与学习",
    "keywords": "Excel CSV 数据分析 百分点 笔记 决策 选型 复盘 写作 制图",
    "sections": [
      {
        "id": "brief",
        "label": "把模糊需求变成可以交付的任务",
        "group": "理清需求和证据"
      },
      {
        "id": "sources",
        "label": "核对多份资料，解决数字冲突"
      },
      {
        "id": "clean",
        "label": "清洗 Excel 或 CSV，找出重复和缺失",
        "group": "整理与分析数据",
        "quick": true,
        "quickLabel": "清洗表格"
      },
      {
        "id": "metrics",
        "label": "算对到场率，识别平均数陷阱"
      },
      {
        "id": "feedback",
        "label": "分析用户反馈，保留少数意见"
      },
      {
        "id": "charts",
        "label": "选对图表，让标题、数据和坐标一致"
      },
      {
        "id": "decision",
        "label": "比较报价，写一页决策备忘",
        "group": "从分析到交付"
      },
      {
        "id": "email",
        "label": "把内部讨论改成对外邮件",
        "quick": true,
        "quickLabel": "写邮件"
      },
      {
        "id": "slides",
        "label": "做三页 PPT，先把结论写成页标题",
        "quick": true,
        "quickLabel": "做 PPT"
      },
      {
        "id": "study",
        "label": "让 AI 当教练，检查自己是否真的会了",
        "group": "复习与验收"
      },
      {
        "id": "review",
        "label": "验收整份报告，留下下次能复用的检查"
      }
    ]
  },
  /* workshop:end */
  {
    href: "topics/pencil-docs-zh.html", icon: "📘", tag: "设计与创作", color: "#5b5bf6",
    title: "pen.dev（Pencil）操作手册",
    desc: "查阅 Pencil 的界面、设计文件与常用操作。",
    keywords: "pencil 设计 pen 文件 组件 变量 快捷键 安装 激活 导入 导出 cli 画布",
    sections: [
  {
    "id": "installation",
    "label": "安装",
    "group": "快速开始"
  },
  {
    "id": "authentication",
    "label": "认证与激活"
  },
  {
    "id": "ai-integration",
    "label": "AI 集成"
  },
  {
    "id": "pen-files",
    "label": ".pen 文件、草稿与恢复",
    "group": "核心概念"
  },
  {
    "id": "design-as-code",
    "label": "把设计与代码放在同一次评审里"
  },
  {
    "id": "interface",
    "label": "pen.dev 界面"
  },
  {
    "id": "variables",
    "label": "变量与主题：同一个按钮切换两套颜色"
  },
  {
    "id": "components",
    "label": "组件实操：两个按钮共享样式，各自保留文案",
    "quick": true,
    "quickLabel": "复用组件"
  },
  {
    "id": "slots",
    "label": "插槽：同一张卡片里放不同操作"
  },
  {
    "id": "code-on-canvas",
    "label": "画布上的代码 Code on Canvas"
  },
  {
    "id": "design-libraries",
    "label": "跨文件复用与库更新"
  },
  {
    "id": "import-export",
    "label": "导入与导出"
  },
  {
    "id": "shortcuts",
    "label": "键盘快捷键"
  },
  {
    "id": "design-to-code",
    "label": "设计 ↔ 代码",
    "group": "设计与代码"
  },
  {
    "id": "troubleshooting",
    "label": "故障排查",
    "group": "疑难解答",
    "quick": true,
    "quickLabel": "连接排错"
  },
  {
    "id": "pen-format",
    "label": ".pen 文件格式",
    "group": "开发者"
  },
  {
    "id": "pencil-cli",
    "label": "pen.dev CLI"
  }
]
  },
  {
    href: "topics/pencil-claude-code-best-practices.html", icon: "⚡", tag: "设计与创作", color: "#0ea5e9",
    title: "pen.dev × Claude Code 实战",
    desc: "从设计稿到代码，了解 Pencil 与 Claude Code 的协作流程。",
    keywords: "pencil claude 工作流 提示词 prompt 设计系统 避坑 案例 最佳实践",
    sections: [
  {
    "id": "intro",
    "label": "先拿到可以验收的三个结果",
    "group": "导读"
  },
  {
    "id": "setup",
    "label": "环境搭建标准流程",
    "group": "上手",
    "quick": true,
    "quickLabel": "连接工具"
  },
  {
    "id": "workflows",
    "label": "四步实战：商品卡片从画布到运行页面"
  },
  {
    "id": "prompts",
    "label": "实战提示词范例集",
    "group": "实战",
    "quick": true,
    "quickLabel": "实操模板"
  },
  {
    "id": "design-system",
    "label": "从第二处复用开始建组件库"
  },
  {
    "id": "prompt-patterns",
    "label": "高效提示词模式"
  },
  {
    "id": "advanced",
    "label": "高级玩法",
    "group": "进阶"
  },
  {
    "id": "pitfalls",
    "label": "从实际症状找到出错的那一层"
  },
  {
    "id": "cases",
    "label": "项目复盘：筛选效率和组件复用"
  },
  {
    "id": "resources",
    "label": "资源与来源索引",
    "group": "附录"
  }
]
  },
  {
    href: "topics/ai-ui-design-collab.html", icon: "🎨", tag: "设计与创作", color: "#7c3aed",
    title: "AI 与 UI 设计协作",
    desc: "串联设计工具、组件规范与实现验收，建立完整的 UI 工作流。",
    keywords: "figma pencil.dev stitch galileo v0 claude code codex mcp 设计 token variables compose material3 配色 主题 android 视觉回归 paparazzi roborazzi 截图 协同 设计系统 双向同步 配色 字体 间距 圆角 暗色 dynamic color material you auto layout dev mode code connect style dictionary",
    sections: [
  {
    "id": "intro",
    "label": "从一个按钮判断设计是否交付",
    "group": "导读"
  },
  {
    "id": "map",
    "label": "按现有材料选择协作方式",
    "group": "工具地图"
  },
  {
    "id": "consume",
    "label": "节点、文件、截图分别能证明什么"
  },
  {
    "id": "pipeline",
    "label": "Android 项目从接稿到交付的五步",
    "group": "Android 端到端"
  },
  {
    "id": "tokens",
    "label": "把设计变量映射到项目主题"
  },
  {
    "id": "compose",
    "label": "Compose 实现：显示状态，向上交付点击"
  },
  {
    "id": "verify",
    "label": "验收清单：截图、点击与无障碍",
    "group": "质量与回归",
    "quick": true,
    "quickLabel": "截图验收"
  },
  {
    "id": "sync",
    "label": "设计变更后，怎样让实现跟上"
  },
  {
    "id": "cases",
    "label": "完整案例：商品详情页的加购按钮",
    "group": "实战",
    "quick": true,
    "quickLabel": "工程案例"
  },
  {
    "id": "antipatterns",
    "label": "返工时先查什么"
  },
  {
    "id": "prompts",
    "label": "可复制的设计交接与纠偏任务",
    "group": "附录"
  },
  {
    "id": "ios-web",
    "label": "同一个加购动作，怎样迁移到 iOS 和 Web"
  },
  {
    "id": "resources",
    "label": "资源与来源索引"
  }
]
  },
  {
    href: "topics/claude-code-guide.html", icon: "⛏️", tag: "编程工具与模型", color: "#d9634a",
    title: "Claude Code 使用指南",
    desc: "安装、换号、写项目规则，跟着示例修改旧项目并验证结果。",
    keywords: "Claude Code 配置 换账号 登录 Figma Pencil pen.dev 故障 最佳实践 第三方模型 OpenRouter DeepSeek Kimi GLM MiniMax Qwen Gemini Grok Llama 课程",
    meta: ["2026-12-22", "34 个学习单元", "官方 × 社区 × 实操"],
    sections: [
  {
    "id": "learning-paths",
    "label": "按目标选课：第一次交付、排错与进阶",
    "group": "01 起步与认知"
  },
  {
    "id": "mental-model",
    "label": "我在哪台电脑、哪个文件夹里工作？"
  },
  {
    "id": "setup",
    "label": "安装、登录，在自己的电脑上跑通第一条请求"
  },
  {
    "id": "first-task",
    "label": "第一份作品：做出阅读清单，刷新后还能用"
  },
  {
    "id": "official-practice",
    "label": "官方方法实操：把一句需求变成可验收的任务",
    "group": "02 把工具用好"
  },
  {
    "id": "safe-change-workflow",
    "label": "已有项目怎么改：先看懂，再改动，最后证明"
  },
  {
    "id": "community-practice",
    "label": "一线实践：审计划、找反例，把返工挡在动手前"
  },
  {
    "id": "context",
    "label": "任务太长或中断：压缩、重开与继续的选择"
  },
  {
    "id": "scratchpad-workflow",
    "label": "任务做到一半怎么办：工作记录与可靠接续"
  },
  {
    "id": "project-rules",
    "label": "CLAUDE.md 怎么写：用一份真实项目说明做验证",
    "group": "03 配置与账号"
  },
  {
    "id": "config-auth",
    "label": "settings.json 放哪，谁优先？",
    "quick": true,
    "quickLabel": "配置入门"
  },
  {
    "id": "config-examples",
    "label": "三次启动看懂配置：默认、临时调整、恢复"
  },
  {
    "id": "account-switch",
    "label": "换账号、换组织、订阅与 API：完整操作顺序",
    "quick": true,
    "quickLabel": "换账号"
  },
  {
    "id": "permissions",
    "label": "权限怎么给：让它干活，也保留可控边界"
  },
  {
    "id": "settings-lab",
    "label": "settings.json 实验：覆盖、合并与错误恢复"
  },
  {
    "id": "third-party-models",
    "label": "切换第三方模型：直连与 OpenRouter"
  },
  {
    "id": "claude-memory",
    "label": "CLAUDE.md、rules 与自动记忆：信息放在哪"
  },
  {
    "id": "troubleshooting",
    "label": "故障排查：从症状和错误码找到下一步",
    "group": "04 排错与恢复",
    "quick": true,
    "quickLabel": "故障排查"
  },
  {
    "id": "config-debug",
    "label": "配置不生效与环境污染：逐层查来源"
  },
  {
    "id": "model-cost",
    "label": "选模型与推理强度：用同一个任务比较总成本",
    "group": "05 实战与进阶"
  },
  {
    "id": "bug-workflow",
    "label": "复现实验：为什么点删除却删了另一本书？"
  },
  {
    "id": "feature-workflow",
    "label": "给阅读清单加筛选：从需求到四步验收"
  },
  {
    "id": "existing-code-lab",
    "label": "完整实例：改好一个旧项目，并证明没有改坏",
    "quick": true,
    "quickLabel": "下载实战项目"
  },
  {
    "id": "design-workflow",
    "label": "实战三：Figma → 代码 → 浏览器验收",
    "group": "06 工具组合实践"
  },
  {
    "id": "pencil-workflow",
    "label": "实战四：pen.dev / Pencil，与代码共同迭代设计"
  },
  {
    "id": "tool-stack",
    "label": "交付前的独立复核：代码差异、证据与未验证项"
  },
  {
    "id": "extensions",
    "label": "Skills、MCP、Hooks、子代理：什么时候才需要",
    "group": "07 自动化与团队"
  },
  {
    "id": "skill-engineering",
    "label": "把重复操作变成技能：一个可检验的完整例子"
  },
  {
    "id": "automation",
    "label": "长任务、批量工作与自动化：先让一次运行可靠"
  },
  {
    "id": "team-quality",
    "label": "从个人顺手到团队可用：试运行、质量门槛与复盘"
  },
  {
    "id": "claude-recovery",
    "label": "继续会话、撤销文件与检查点回退"
  },
  {
    "id": "commands",
    "label": "命令速查：终端、会话与语音听写",
    "group": "08 速查与更新"
  },
  {
    "id": "whats-new",
    "label": "近期变化与升级验收"
  },
  {
    "id": "resources",
    "label": "遇到旧教程或冲突说明，怎样核实"
  }
]
  },
  {
    href: "topics/ai-browser-computer-use.html", icon: "🌐", tag: "自动化与智能体", color: "#2563eb",
    title: "AI 浏览器与桌面操作实战",
    desc: "从一次站内搜索开始，跟着示例检查手机和桌面表现，把操作步骤写成可复测的用例。",
    keywords: "Playwright browser UI desktop E2E QA 自动化 测试 浏览器 桌面",
    sections: [
  {
    "id": "overview",
    "label": "先做一次搜索验收",
    "group": "开始一次验收",
    "quick": true,
    "quickLabel": "首次验收"
  },
  {
    "id": "architecture-duel",
    "label": "看结构、看画面，还是操作桌面"
  },
  {
    "id": "best-companions",
    "label": "按任务选择工具",
    "group": "选择工具"
  },
  {
    "id": "stagehand-deep",
    "label": "从探索动作到稳定步骤"
  },
  {
    "id": "browser-use-deep",
    "label": "给多步助手设好终点"
  },
  {
    "id": "agentql-crawl4ai",
    "label": "从页面提取可核查的资料"
  },
  {
    "id": "codex-tutorial",
    "label": "让 Codex 复现并修复一个问题",
    "group": "交给编码助手"
  },
  {
    "id": "claude-mcp-tutorial",
    "label": "让 Claude Code 检查页面行为"
  },
  {
    "id": "tips-and-hacks",
    "label": "等待、弹窗和下载的验收办法",
    "group": "常见交互"
  },
  {
    "id": "auth-persistence",
    "label": "登录与人工接手"
  },
  {
    "id": "context-distillation",
    "label": "把长页面整理成一份检查清单"
  },
  {
    "id": "anti-bot-shadowdom",
    "label": "控件不可见或点不到时"
  },
  {
    "id": "execution-modes",
    "label": "选本机、云端还是持续集成",
    "group": "环境与验收设计"
  },
  {
    "id": "use-case-matrix",
    "label": "不同岗位要看哪些结果"
  },
  {
    "id": "strategic-playbooks",
    "label": "设计能查出问题的验收样本"
  },
  {
    "id": "production-sops",
    "label": "发布验收：检查版本、交互与搜索",
    "group": "完整练习与排错",
    "quick": true,
    "quickLabel": "完整脚本"
  },
  {
    "id": "safety-sandboxing",
    "label": "隔离测试数据与重复执行"
  },
  {
    "id": "faq-resources",
    "label": "按症状定位失败"
  }
]
  },
  {
    href: "topics/codex-guide.html", icon: "🟢", tag: "编程工具与模型", color: "#0d9373",
    title: "Codex 使用指南",
    desc: "从第一个网页到交付，掌握 Skydive、Your dot、切换模型与配置排错。",
    keywords: "Codex 配置 换账号 登录 Figma Pencil pen.dev 故障 最佳实践 第三方模型 OpenRouter DeepSeek Kimi GLM MiniMax Qwen Gemini Grok Llama 课程",
    meta: ["2026-12-22", "32 个学习单元", "官方 × 社区 × 实操"],
    sections: [
  {
    "id": "learning-paths",
    "label": "按目标选课：第一次交付、排错与进阶",
    "group": "01 起步与认知"
  },
  {
    "id": "overview",
    "label": "我在哪台电脑、哪个文件夹里工作？"
  },
  {
    "id": "setup",
    "label": "安装、登录，在自己的电脑上跑通第一条请求"
  },
  {
    "id": "first-task",
    "label": "第一份作品：做出阅读清单，刷新后还能用"
  },
  {
    "id": "skydive",
    "label": "Skydive 与 Codex 语音怎么用",
    "group": "02 把工具用好",
    "quick": true,
    "quickLabel": "Skydive 语音"
  },
  {
    "id": "official-practice",
    "label": "官方方法实操：把一句需求变成可验收的任务"
  },
  {
    "id": "community-practice",
    "label": "开发者实战：写清边界、复现误删、自动验收"
  },
  {
    "id": "context",
    "label": "任务太长或中断：压缩、重开与继续的选择"
  },
  {
    "id": "project-rules",
    "label": "AGENTS.md 怎么写：用一份真实项目说明做验证",
    "group": "03 配置与账号"
  },
  {
    "id": "config-auth",
    "label": "config.toml：配置放哪里，哪一层生效",
    "quick": true,
    "quickLabel": "配置入门"
  },
  {
    "id": "config-examples",
    "label": "三次启动看懂配置：默认、临时调整、恢复"
  },
  {
    "id": "account-switch",
    "label": "换账号、换组织、订阅与 API：完整操作顺序",
    "quick": true,
    "quickLabel": "换账号"
  },
  {
    "id": "permissions",
    "label": "权限怎么给：让它干活，也保留可控边界"
  },
  {
    "id": "config-provider",
    "label": "提供商与网关：读懂 model、base_url、env_key"
  },
  {
    "id": "third-party-models",
    "label": "切换第三方模型：直连与 OpenRouter"
  },
  {
    "id": "profiles",
    "label": "配置两种工作方式：只读审阅与日常开发"
  },
  {
    "id": "troubleshooting",
    "label": "故障排查：从症状和错误码找到下一步",
    "group": "04 排错与恢复",
    "quick": true,
    "quickLabel": "故障排查"
  },
  {
    "id": "config-debug",
    "label": "配置不生效与环境污染：逐层查来源"
  },
  {
    "id": "model-cost",
    "label": "模型怎么选：Sol、Astra、推理强度与用量",
    "group": "05 实战与进阶"
  },
  {
    "id": "bug-workflow",
    "label": "复现实验：为什么点删除却删了另一本书？"
  },
  {
    "id": "feature-workflow",
    "label": "给阅读清单加筛选：从需求到四步验收"
  },
  {
    "id": "design-workflow",
    "label": "Figma 到代码：先核对节点，再做浏览器验收",
    "group": "06 工具组合实践"
  },
  {
    "id": "pencil-workflow",
    "label": "Pencil 与 pen.dev：让画布和项目组件一致"
  },
  {
    "id": "tool-stack",
    "label": "阅读清单交付验收：浏览器复测与代码交接"
  },
  {
    "id": "extensions",
    "label": "Skills、MCP、Hooks、子代理：什么时候才需要",
    "group": "07 自动化与团队"
  },
  {
    "id": "automation",
    "label": "Persistent 持续工作模式与批量自动化"
  },
  {
    "id": "remote-work",
    "label": "本机、工作树、SSH 与云端：不要改错那份代码"
  },
  {
    "id": "dots",
    "label": "Your dot 怎么跟进任务",
    "quick": true,
    "quickLabel": "Your dot 实战"
  },
  {
    "id": "commands",
    "label": "命令速查：每行一条，按输入位置查找",
    "group": "08 速查与更新"
  },
  {
    "id": "whats-new",
    "label": "近期变化与升级验收"
  },
  {
    "id": "config-reference",
    "label": "config.toml 字段速查与迁移",
    "quick": true,
    "quickLabel": "配置字段速查"
  },
  {
    "id": "resources",
    "label": "遇到旧教程或冲突说明，怎样核实"
  }
]
  },
  {
    href: "topics/gpt-image-guide.html", icon: "🎨", tag: "设计与创作", color: "#7c3aed",
    title: "GPT 图像生成指南",
    desc: "从构图草案到局部编辑，检查中文文字、版式、一致性与交付规格。",
    keywords: "图像生成 image generation dall-e gpt-4o 提示词 prompt 风格 style 文字渲染 text rendering 图片编辑 editing 透明背景 png 吉卜力 ghibli 像素画 pixel art logo 设计 ui 电商 产品图 信息图 infographic 社交媒体 表情包 贴纸 版权 copyright 安全 safety midjourney stable diffusion 对比 comparison 角色一致性 character consistency seed custom gpt image 2.0 2.5",
    sections: [
  {
    "id": "evolution",
    "label": "从一张活动海报开始",
    "group": "从第一张图到交付"
  },
  {
    "id": "prompt-framework",
    "label": "三轮做完一张可交付的海报"
  },
  {
    "id": "text-rendering",
    "label": "中文、数字、图表：怎样避免成片出错",
    "quick": true,
    "quickLabel": "文字排版"
  },
  {
    "id": "image-editing",
    "label": "局部重绘：如何减少改一处、坏三处",
    "quick": true,
    "quickLabel": "局部修改"
  },
  {
    "id": "prompt-advanced",
    "label": "如何把“高级一点”改成能执行的要求",
    "group": "按问题查方法"
  },
  {
    "id": "style-control",
    "label": "风格词典：同一构图，比较四种视觉语言"
  },
  {
    "id": "consistency",
    "label": "系列图如何保持主体和风格一致"
  },
  {
    "id": "scenarios",
    "label": "16 个可复制的场景模板",
    "quick": true,
    "quickLabel": "图像模板"
  },
  {
    "id": "expert-tricks",
    "label": "按失败现象改提示词"
  },
  {
    "id": "resources",
    "label": "开发接入：模型、参数与请求样例",
    "group": "选型、开发与验收"
  },
  {
    "id": "subscription",
    "label": "一张可用图片到底花了多少"
  },
  {
    "id": "comparison",
    "label": "同一份素材，怎样比较不同模型"
  },
  {
    "id": "safety-copyright",
    "label": "发布前的最后一次检查"
  }
]
  },
  {
    href: "topics/env-auth-clinic.html", icon: "🚑", tag: "问题排查", color: "#e11d48",
    title: "环境与登录排查",
    desc: "按症状查找 CLI 安装、认证、网络与环境配置问题。",
    keywords: "登录 报错 环境 变量 换电脑 多账号 共用 会员 订阅 invalid api key 401 403 429 529 限流 额度 usage limit 计费 auth 认证 凭证 重置 修复 排查 诊断 keychain 钥匙串 代理 proxy ssh 容器 ci token vs code 扩展 windows node 版本 案例 复盘 credit balance wsl econnreset 超时",
    sections: [
  {
    "id": "overview",
    "label": "从第一条报错选检查入口",
    "group": "先定位"
  },
  {
    "id": "diagnose",
    "label": "先确认运行位置、实际程序和设置来源",
    "quick": true,
    "quickLabel": "自查环境"
  },
  {
    "id": "claude-cred",
    "label": "Claude Code 换号后，为什么还在走 API",
    "group": "Claude Code"
  },
  {
    "id": "claude-config",
    "label": "Claude Code 设置不生效：找到覆盖它的文件"
  },
  {
    "id": "claude-er",
    "label": "Claude Code 401、403、429 和插件失灵",
    "quick": true,
    "quickLabel": "Claude 报错"
  },
  {
    "id": "codex-cred",
    "label": "Codex 已登录，为什么请求仍走别处",
    "group": "Codex"
  },
  {
    "id": "codex-config",
    "label": "Codex 配置不生效：项目、profile 和用户默认"
  },
  {
    "id": "codex-er",
    "label": "Codex 启动失败、协议错误或连接中断",
    "quick": true,
    "quickLabel": "Codex 报错"
  },
  {
    "id": "shared",
    "label": "使用共享电脑：确认身份后再开始任务",
    "group": "不同环境"
  },
  {
    "id": "machines",
    "label": "换电脑：哪些内容可以复用，哪些要重建"
  },
  {
    "id": "headless",
    "label": "SSH、容器和 CI：先分清登录发生在哪里"
  },
  {
    "id": "cases",
    "label": "四个排查示例：什么证据能缩小范围",
    "group": "修复与复核"
  },
  {
    "id": "reset",
    "label": "只撤销出错的那一项"
  },
  {
    "id": "map",
    "label": "双工具命令与配置位置速查"
  }
]
  },
  {
    href: "topics/android-crash-anr.html", icon: "⚡", tag: "问题排查", color: "#65a30d",
    title: "Android Crash 与 ANR 排查",
    desc: "用原始日志、版本、堆栈和时间线验证闪退与无响应的真实触发条件。",
    keywords: "android anr crash 崩溃 卡顿 稳定性 firebase play console native 堆栈 日志 排查",
    sections: [
  {
    "id": "overview",
    "label": "先判断事件类型，再选证据",
    "group": "入门 · 建立地图"
  },
  {
    "id": "read-crash",
    "label": "第一课:读懂一次崩溃",
    "quick": true,
    "quickLabel": "读崩溃栈"
  },
  {
    "id": "crash-catalog",
    "label": "常见 Crash 图鉴与根治",
    "group": "进阶 · 分类击破"
  },
  {
    "id": "anr",
    "label": "ANR 排查：从超时类型追到阻塞源",
    "quick": true,
    "quickLabel": "ANR 分析"
  },
  {
    "id": "native",
    "label": "Native Crash：从信号到源码行"
  },
  {
    "id": "toolbox",
    "label": "工具箱与用法：先问证据在哪",
    "group": "取证工具"
  },
  {
    "id": "consoles",
    "label": "Play Console 与 Firebase：线上问题的两副镜头"
  },
  {
    "id": "device-data",
    "label": "测试机数据导出：把事故现场完整带走"
  },
  {
    "id": "detective",
    "label": "疑难杂症侦查术：把不可观测变成可验证",
    "group": "疑难问题与 AI 复核"
  },
  {
    "id": "ai-method",
    "label": "AI 结合：证据质量决定排查上限",
    "quick": true,
    "quickLabel": "AI 辅助排查"
  },
  {
    "id": "ai-workflow",
    "label": "AI 工作流与原创 crash-triage Skill"
  },
  {
    "id": "governance",
    "label": "治理体系：从救火到稳定性复利"
  }
]
  },
  {
    href: "topics/ai-leverage-guide.html", icon: "🧭", tag: "AI 入门与方法", color: "#7c3aed",
    title: "AI 入门与应用方法",
    desc: "把五条会议记录改成行动清单，再学习如何查证、写通知和安排时间。",
    keywords: "ai 能干什么 有什么用 提效 效率 场景 用法 写作 文档 周报 调研 学习 入门 数据 分析 自动化 生活 心法 提示词 prompt 误区 新手 学ai 怎么学 选工具 对比 gemini chatgpt claude codex deep research 深度调研 vibe coding",
    sections: [
  {
    "id": "map",
    "label": "第一次试用：把五句话整理成行动清单",
    "group": "动手起步",
    "quick": true,
    "quickLabel": "会议纪要"
  },
  {
    "id": "matrix",
    "label": "挑任务：先选你能检查对错的事"
  },
  {
    "id": "tools",
    "label": "怎么选工具：聊天、联网、文件还是编程助手"
  },
  {
    "id": "writing",
    "label": "写通知和周报：同一组事实，写给不同的人",
    "group": "常用工作",
    "quick": true,
    "quickLabel": "通知与周报"
  },
  {
    "id": "research",
    "label": "做调研：用原文解决相互冲突的答案"
  },
  {
    "id": "data-auto",
    "label": "分析表格：去重、取消与人数对账"
  },
  {
    "id": "life",
    "label": "做计划：用时间和资源检验可行性",
    "quick": true,
    "quickLabel": "排计划"
  },
  {
    "id": "coding",
    "label": "做第一个网页：先让一个动作跑通"
  },
  {
    "id": "principles",
    "label": "回答不对，怎样只纠正出错的那一步",
    "group": "复核与复用"
  },
  {
    "id": "cases",
    "label": "组合练习：用三份材料做一项决定"
  },
  {
    "id": "learning-path",
    "label": "把第一次成功变成下次还能用的流程"
  },
  {
    "id": "resources",
    "label": "按卡点继续学：从模板到可运行项目"
  }
]
  },
  {
    href: "topics/prompt-context-engineering.html", icon: "🎯", tag: "AI 入门与方法", color: "#0891b2",
    title: "提示词与上下文工程",
    desc: "用具体错例练习改写，按交付物查找 12 种提示模板和对应检查方法。",
    keywords: "提示词 prompt 上下文 context 工程 写提示 怎么问 few-shot 示例 思维链 cot xml 角色 预填充 json 结构化 输出 系统提示 system claude.md agents.md 压缩 子代理 模板 幻觉 评估 反模式 玄学 注意力 多模态 图片 pdf 截图 视觉 vision rag 检索增强 引用 citations gpt gemini 模型差异 token 经济学 缓存 caching 成本 注入 injection 安全 owasp 案例 版本管理 a/b测试 模型路由 routing 自动切换 路由器 router litellm routellm 级联 cascade",
    sections: [
  {
    "id": "overview",
    "label": "先改一条提示词，看看结果为什么变了",
    "group": "把需求说准"
  },
  {
    "id": "basics",
    "label": "七种改写，分别解决七类偏差"
  },
  {
    "id": "templates",
    "label": "12 份可复制模板，按交付物选择",
    "quick": true,
    "quickLabel": "提示词模板"
  },
  {
    "id": "multimodal",
    "label": "截图、表格和 PDF：先核对助手实际看到了什么",
    "group": "准备材料"
  },
  {
    "id": "context",
    "label": "上下文取舍：长资料该给哪几段"
  },
  {
    "id": "rag",
    "label": "知识库问答：分清没找到、没读对和没说清",
    "quick": true,
    "quickLabel": "知识库问答"
  },
  {
    "id": "structured",
    "label": "让程序接得住：JSON、空值和业务校验"
  },
  {
    "id": "cases",
    "label": "六组改写：从坏结果倒推缺失条件",
    "group": "验证与排错"
  },
  {
    "id": "eval",
    "label": "提示词评估：拿五个样本做一次对照",
    "quick": true,
    "quickLabel": "测试提示词"
  },
  {
    "id": "antipatterns",
    "label": "为什么加了很多要求，答案反而更差"
  },
  {
    "id": "agentic",
    "label": "跨会话继续：怎样交接已做的工作",
    "group": "跨会话与工具"
  },
  {
    "id": "tools",
    "label": "项目说明、对话和配置，分别放什么"
  },
  {
    "id": "security",
    "label": "外部资料里夹着指令，如何稳妥处理"
  },
  {
    "id": "models",
    "label": "换模型或换客户端，怎样公平比较",
    "group": "模型与成本"
  },
  {
    "id": "cost",
    "label": "算清一次合格交付到底花了多少"
  },
  {
    "id": "routing",
    "label": "设计分流规则：什么任务值得升级处理"
  },
  {
    "id": "resources",
    "label": "查原文：按问题找对应的技术说明",
    "group": "常用查阅"
  }
]
  },
  {
    href: "topics/ai-capability-expansion.html", icon: "🧗", tag: "AI 入门与方法", color: "#ea580c",
    title: "用 AI 学会一项新技能",
    desc: "从已有经验出发，用项目练习迁移技能，验证自己能独立完成下一次任务。",
    keywords: "全栈 转型 扩展 边界 移动端 android ios web 后端 服务端 独立开发 一人公司 学习方法 方法论 跨域 映射",
    sections: [
  {
    "id": "mindset",
    "label": "选一个能独立验收的小项目",
    "group": "从已有经验出发"
  },
  {
    "id": "engine",
    "label": "从模仿到独立完成的五次练习"
  },
  {
    "id": "mapping",
    "label": "迁移旧经验：先说相似处，再找会失效的地方"
  },
  {
    "id": "case-studies",
    "label": "实战：页面保存与数据库更新",
    "group": "四个动手练习",
    "quick": true,
    "quickLabel": "动手做项目"
  },
  {
    "id": "indie",
    "label": "独立开发：先验证别人是否真的需要它",
    "group": "把项目交给别人"
  },
  {
    "id": "learning-system",
    "label": "检验是否学会：换输入、换场景、独立重做",
    "quick": true,
    "quickLabel": "学习与复盘"
  },
  {
    "id": "pitfalls",
    "label": "程序跑起来了，为什么换输入就错",
    "group": "复盘与迁移"
  },
  {
    "id": "resources",
    "label": "按能力缺口选下一门练习"
  }
]
  },
  {
    href: "topics/toolchain-changelog.html", icon: "📅", tag: "更新日志", color: "#b45309",
    title: "AI 工具更新日志",
    desc: "核对版本差异、迁移影响和生效日期，找出升级后需要复测的操作。",
    keywords: "更新 变化 版本 changelog 发布 release notes 升级 破坏性变更 breaking change 新功能 新版本 弃用 deprecated 迁移 opus 5 sonnet 5 gpt-5.6 subtask fork 权限模式 manual 新特性 最新 时效",
    sections: [
  {
    "id": "how-to-read",
    "label": "如何使用更新记录"
  },
  {
    "id": "breaking",
    "label": "本轮更新与迁移",
    "quick": true,
    "quickLabel": "本轮变化"
  },
  {
    "id": "m2026-09",
    "label": "官方更新入口"
  },
  {
    "id": "method",
    "label": "升级与回退检查",
    "quick": true,
    "quickLabel": "升级复查"
  }
]
  },
  {
    href: "topics/ops-basics.html", icon: "🛠️", tag: "工程基础", color: "#a16207",
    title: "服务器、网络与部署",
    desc: "从一个本机网页开始，看懂连接失败、404、域名和部署回退。",
    keywords: "服务器 运维 部署 网络 linux vps ssh systemd nginx 反向代理 https tls ssl certbot let's encrypt dns 防火墙 ufw 安全组 github actions ci cd 进程托管 端口 包管理器 apt dnf apk 权限 sudo chmod chown docker 容器 密钥 env 环境变量 故障 502 504 ssh 连不上 磁盘满 oom ssl 过期 挖坑 独立开发者 全栈 扫盲 入门 基础 基座",
    sections: [
  {
    "id": "intro",
    "label": "第一次预览：看懂正常、404 和连接失败",
    "group": "引子",
    "quick": true,
    "quickLabel": "本地预览"
  },
  {
    "id": "roadmap",
    "label": "五阶段路线图",
    "group": "路线图"
  },
  {
    "id": "stage1",
    "label": "R1 · 先判断项目需要哪种托管"
  },
  {
    "id": "stage2",
    "label": "R2 · 确认运行目录、用户与进程"
  },
  {
    "id": "stage3",
    "label": "R3 · 从浏览器核对域名、HTTPS 与资源路径"
  },
  {
    "id": "stage4",
    "label": "R4 · 发布一个能确认版本、能回退的网页",
    "quick": true,
    "quickLabel": "发布与回退"
  },
  {
    "id": "stage5",
    "label": "R5 · 从一次失败请求定位发布问题"
  },
  {
    "id": "m1-1",
    "label": "1.1 什么是\"服务器\"",
    "group": "模块 1 · Linux"
  },
  {
    "id": "m1-2",
    "label": "1.2 三个基础概念:文件系统、进程、端口"
  },
  {
    "id": "m1-3",
    "label": "1.3 SSH 不只是\"远程登录\""
  },
  {
    "id": "m1-4",
    "label": "1.4 包管理器速查"
  },
  {
    "id": "m1-5",
    "label": "1.5 权限与用户"
  },
  {
    "id": "m2-1",
    "label": "2.1 一张图看懂 HTTP → TCP → IP → 网卡",
    "group": "模块 2a · 概念基础"
  },
  {
    "id": "m2-2",
    "label": "2.2 DNS 如何找到服务地址"
  },
  {
    "id": "m2-3",
    "label": "2.3 HTTPS / TLS / Let's Encrypt"
  },
  {
    "id": "m2-4",
    "label": "2.4 Nginx 怎样转发请求"
  },
  {
    "id": "m2-5",
    "label": "2.5 防火墙:为什么 80/443 通了别的还连不上"
  },
  {
    "id": "m2-6",
    "label": "2.6 常见攻击面速查"
  },
  {
    "id": "m2-7",
    "label": "2.7 端口和监听地址",
    "group": "模块 2b · 工作流"
  },
  {
    "id": "m2-8",
    "label": "2.8 localhost 指向哪台机器"
  },
  {
    "id": "m2-9",
    "label": "2.9 VPN 与代理:识别请求经过哪一层"
  },
  {
    "id": "m2-10",
    "label": "2.10 公网、私网与 NAT 的地址转换"
  },
  {
    "id": "m2-11",
    "label": "2.11 连接、响应和延迟的检查方法",
    "group": "模块 2c · 工具演进"
  },
  {
    "id": "m2-12",
    "label": "2.12 HTTP/2 与 HTTP/3 演进:协议为啥要升级"
  },
  {
    "id": "m2-13",
    "label": "2.13 IPv6 地址与双栈连接"
  },
  {
    "id": "m3-1",
    "label": "3.1 发布前后要核对的七步",
    "group": "模块 3 · 部署"
  },
  {
    "id": "m3-2",
    "label": "3.2 systemd 如何管理 Node 服务"
  },
  {
    "id": "m3-3",
    "label": "3.3 Nginx 反代实战配置模板"
  },
  {
    "id": "m3-4",
    "label": "3.4 何时需要容器化"
  },
  {
    "id": "m3-5",
    "label": "3.5 用 GitHub Actions 检查并发布静态产物"
  },
  {
    "id": "m3-6",
    "label": "3.6 区分本地变量、构建配置与服务端密钥"
  },
  {
    "id": "appA",
    "label": "5 类常见故障与复查方法",
    "group": "附录",
    "quick": true,
    "quickLabel": "查故障"
  },
  {
    "id": "appB",
    "label": "推荐资源"
  },
  {
    "id": "appC",
    "label": "术语速查表"
  }
]
  },
  {
    href: "topics/google-ai-ecosystem.html", icon: "🌐", tag: "编程工具与模型", color: "#1a73e8",
    title: "Google AI 生态指南",
    desc: "用 Gemini Notebook（原 NotebookLM）核对资料，用 Gemini API 和 Antigravity 制作任务看板。",
    keywords: "google antigravity agy notebooklm ai studio gemini canvas sketch 智能体 agentic cli ide sdk slash commands subagent planning mode sandbox python sdk source grounding 2m 上下文 播客 生成 流程",
    sections: [
  {
    "id": "intro",
    "label": "先选入口，做一张可核查的任务表",
    "group": "开始与练习"
  },
  {
    "id": "ch5-1",
    "label": "完整实战：从三份会议记录到可筛选的看板",
    "quick": true,
    "quickLabel": "会议看板"
  },
  {
    "id": "ch2-2",
    "label": "整理来源，让旧稿和改版都能追溯",
    "group": "资料与原型"
  },
  {
    "id": "ch2-1",
    "label": "Gemini Notebook（原 NotebookLM）如何核对引用",
    "quick": true,
    "quickLabel": "Gemini Notebook"
  },
  {
    "id": "ch2-3",
    "label": "把录音变成可复查的摘要或音频概览"
  },
  {
    "id": "ch3-1",
    "label": "Canvas 原型：让错误的状态一眼可见"
  },
  {
    "id": "ch4-1",
    "label": "把已确认的交互交给 Antigravity"
  },
  {
    "id": "ch1-1",
    "label": "Gemini API：跑通第一条请求并检查模型迁移",
    "group": "程序接入与排错",
    "quick": true,
    "quickLabel": "API 接入"
  },
  {
    "id": "ch1-3",
    "label": "结构化输出：给错误答案设一道检查"
  },
  {
    "id": "ch1-2",
    "label": "重复长资料时，怎样判断缓存省了多少"
  },
  {
    "id": "ch-error",
    "label": "请求失败、答非所问或成本暴涨"
  }
]
  },
  {
    href: "topics/antigravity-usage.html", icon: "🛸", tag: "编程工具与模型", color: "#8b5cf6",
    title: "Antigravity 使用指南",
    desc: "通过可复现的代码练习，掌握项目检查、交互命令、任务管理和排错。",
    keywords: "antigravity agy ide cli sdk google gemini subagents mcp custom skill rule plugin sandbox bypass reactive wakeup",
    sections: [
  {
    "id": "sec1",
    "label": "先选工作环境，再开始第一个任务",
    "group": "首次使用"
  },
  {
    "id": "sec2",
    "label": "安装、登录与确认当前目录"
  },
  {
    "id": "sec9",
    "label": "完整实战：清空搜索后保留分类",
    "quick": true,
    "quickLabel": "代码练习"
  },
  {
    "id": "sec3",
    "label": "操作速查：在终端还是会话里输入",
    "group": "日常操作",
    "quick": true,
    "quickLabel": "常用命令"
  },
  {
    "id": "sec4",
    "label": "配置和扩展：一次只改一件事"
  },
  {
    "id": "sec7",
    "label": "计划、权限、上下文和额度分别看哪里"
  },
  {
    "id": "sec5",
    "label": "把一次任务改成可以反复执行的检查",
    "group": "自动化与排错"
  },
  {
    "id": "sec8",
    "label": "从第一条错误找到下一步"
  }
]
  },
  {
    href: "topics/grok-ecosystem-guide.html", icon: "𝕏", tag: "编程工具与模型", color: "#d97706",
    title: "Grok 与 xAI 使用指南",
    desc: "从 X 原帖核查到自动跟进，按来源、时间、用量和交付证据排查问题。",
    keywords: "xai grok grok3 grok4 grokbot bot 数字员工 grokbuild build colossus x search grounding think deepsearch reasoning function calling prompt 缓存 智能体 提示词 模板 agent swarm memphis",
    sections: [
  {
    "id": "intro",
    "label": "要核实消息、写代码，还是持续跟进",
    "group": "先核实一条消息"
  },
  {
    "id": "ch1-3",
    "label": "完整实战：四条消息能证明全量发布吗"
  },
  {
    "id": "ch1-2",
    "label": "X Search：找原帖、去重，别漏掉最后一天",
    "quick": true,
    "quickLabel": "核实 X 消息"
  },
  {
    "id": "ch4-4",
    "label": "两轮复核：挑出标题里多说的那句话"
  },
  {
    "id": "ch5-3",
    "label": "可复制模板：核查、更新、复盘"
  },
  {
    "id": "ch2-1",
    "label": "把一次核查变成 Bot 的长期职责",
    "group": "持续跟进"
  },
  {
    "id": "ch2-4",
    "label": "设好 Routine，确认它确实会按时运行"
  },
  {
    "id": "ch2-3",
    "label": "连接与共享：谁能看到工作成果"
  },
  {
    "id": "ch3-1",
    "label": "Grok Build：从变更通知找到受影响代码",
    "group": "编程与接入"
  },
  {
    "id": "ch1-1",
    "label": "模型选择：用一份试卷比较质量和用量"
  },
  {
    "id": "ch3-3",
    "label": "API 实战：确认工具真的被调用"
  },
  {
    "id": "ch4-2",
    "label": "工具调用：让程序拒绝有歧义的参数"
  },
  {
    "id": "sub-quotas",
    "label": "用量怎么算：比较每条合格结果",
    "group": "成本、故障与交付"
  },
  {
    "id": "ch6-1",
    "label": "429、缺少引用和模型不可用怎么查",
    "quick": true,
    "quickLabel": "排查报错"
  },
  {
    "id": "grok-imagine",
    "label": "把已核实的结论做成发布配图"
  },
  {
    "id": "ch7-1",
    "label": "结课练习：把结论交给下一位同事"
  }
]
  },
  {
    href: "topics/docker/01-intro.html", icon: "🐳", tag: "工程基础", color: "#0284c7",
    title: "Docker 从入门到部署",
    desc: "35 课循序学习容器、镜像、数据持久化、网络与 Compose 部署。",
    keywords: "docker 容器 container 镜像 image 仓库 registry dockerfile compose 部署 微服务 环境 入门 零基础 教程 volume wsl2 network cgroups healthcheck multi-stage",
    sections: [
  {
    "id": "",
    "href": "topics/docker/01-intro.html",
    "label": "第一次用 Docker：跑通最小练习",
    "group": "选对运行环境"
  },
  {
    "id": "",
    "href": "topics/docker/02-what-is-docker.html",
    "label": "镜像和容器分别保存了什么"
  },
  {
    "id": "",
    "href": "topics/docker/03-vm-vs-container.html",
    "label": "需要虚拟机，还是只用容器"
  },
  {
    "id": "",
    "href": "topics/docker/04-core-components.html",
    "label": "命令发到哪台机器：客户端、引擎与仓库"
  },
  {
    "id": "",
    "href": "topics/docker/05-windows-setup.html",
    "label": "Windows：安装 Docker Desktop 并核对 WSL 2",
    "group": "安装与首次运行"
  },
  {
    "id": "",
    "href": "topics/docker/06-mac-linux-setup.html",
    "label": "macOS 与 Linux：安装后确认服务端"
  },
  {
    "id": "",
    "href": "topics/docker/07-registry-mirror.html",
    "label": "拉取镜像失败：区分网络、仓库与登录"
  },
  {
    "id": "",
    "href": "topics/docker/08-hello-world.html",
    "label": "hello-world 打印后退出，怎样确认成功"
  },
  {
    "id": "",
    "href": "topics/docker/09-run-detached.html",
    "label": "把 Nginx 只发布到本机 8080 端口",
    "group": "服务运行与排错"
  },
  {
    "id": "",
    "href": "topics/docker/10-lifecycle-cmds.html",
    "label": "停止、重启与删除：保留哪些状态"
  },
  {
    "id": "",
    "href": "topics/docker/11-exec-into.html",
    "label": "进入运行中的容器，检查配置与进程"
  },
  {
    "id": "",
    "href": "topics/docker/12-logs-detective.html",
    "label": "从日志判断请求有没有到达服务"
  },
  {
    "id": "",
    "href": "topics/docker/13-resource-limits.html",
    "label": "限制 CPU 和内存，核查异常退出"
  },
  {
    "id": "",
    "href": "topics/docker/14-healthcheck.html",
    "label": "健康检查：区分进程在跑和服务可用"
  },
  {
    "id": "",
    "href": "topics/docker/15-why-dockerfile.html",
    "label": "为什么把安装步骤写进 Dockerfile",
    "group": "制作与优化镜像"
  },
  {
    "id": "",
    "href": "topics/docker/16-dockerfile-syntax.html",
    "label": "读懂 FROM、COPY、RUN 和 CMD"
  },
  {
    "id": "",
    "href": "topics/docker/17-dockerignore.html",
    "label": "用 .dockerignore 缩小构建上下文"
  },
  {
    "id": "",
    "href": "topics/docker/18-build-practice.html",
    "label": "实战：把静态网页打包成可访问的镜像"
  },
  {
    "id": "",
    "href": "topics/docker/19-layer-caching.html",
    "label": "构建慢：先看哪一层失去缓存"
  },
  {
    "id": "",
    "href": "topics/docker/20-frontend-deploy.html",
    "label": "部署 Vue 或 React 静态站，解决刷新 404"
  },
  {
    "id": "",
    "href": "topics/docker/21-multi-stage.html",
    "label": "多阶段构建：只带运行需要的文件"
  },
  {
    "id": "",
    "href": "topics/docker/22-ephemeral-data.html",
    "label": "停止和删除容器，数据分别会怎样",
    "group": "数据存储与恢复"
  },
  {
    "id": "",
    "href": "topics/docker/23-volumes.html",
    "label": "用命名卷跨容器保留数据"
  },
  {
    "id": "",
    "href": "topics/docker/24-bind-mounts.html",
    "label": "绑定宿主目录，修改网页后立即预览"
  },
  {
    "id": "",
    "href": "topics/docker/25-volume-backup.html",
    "label": "卷备份：先恢复到新卷再验证"
  },
  {
    "id": "",
    "href": "topics/docker/26-network-types.html",
    "label": "Bridge 和 Host 网络怎样选",
    "group": "网络与服务编排"
  },
  {
    "id": "",
    "href": "topics/docker/27-container-network.html",
    "label": "用服务名互访，避免写死容器 IP"
  },
  {
    "id": "",
    "href": "topics/docker/28-why-compose.html",
    "label": "把一条 run 命令转成 Compose"
  },
  {
    "id": "",
    "href": "topics/docker/29-yaml-syntax.html",
    "label": "YAML 缩进、列表和变量怎么验"
  },
  {
    "id": "",
    "href": "topics/docker/30-compose-up-part1.html",
    "label": "实战：用 Compose 启动网页和 Redis"
  },
  {
    "id": "",
    "href": "topics/docker/31-compose-up-part2.html",
    "label": "服务启动太早：等待依赖就绪"
  },
  {
    "id": "",
    "href": "topics/docker/32-env-security.html",
    "label": "分清 .env、容器环境变量与 secrets",
    "group": "上线与维护"
  },
  {
    "id": "",
    "href": "topics/docker/33-system-prune.html",
    "label": "磁盘空间不足：先定位，再按对象清理"
  },
  {
    "id": "",
    "href": "topics/docker/34-production-root.html",
    "label": "让应用以普通用户运行并验证写权限"
  },
  {
    "id": "",
    "href": "topics/docker/35-cicd-concept.html",
    "label": "交付演练：构建、验收、发布与回退"
  }
]
  }
];
