/* ============================================================
   AI Knowledge Base · Topics Registry (Single Source of Truth)
   Adding a new topic:
   1. Place topic HTML into topics/ (references ../assets/css/site.css &
      ../assets/js/site.js to gain unified interactivity)
   2. Append an object to TOPICS below
   3. Done —— Homepage cards, quick chapter links, and search update automatically.
   ============================================================ */

/* ------------------------------------------------------------
   Curated External Learning Hubs:
   Shared between homepage 'Featured Learning Hubs' and site search.
   ------------------------------------------------------------ */
const LEARN = [
  {"href": "https://learn.chatgpt.com/training/walkthroughs/create-slides-and-docs", "tag": "OpenAI", "title": "Documents and slides", "desc": "Develop notes into a document and an editable presentation."},
  {"href": "https://analysisfunction.civilservice.gov.uk/policy-store/charts-a-checklist/", "tag": "Government Analysis Function", "title": "Accessible charts", "desc": "Review labels, scales, contrast and text alternatives."},
  {"href": "https://www.anthropic.com/research/demystifying-evals-for-ai-agents", "tag": "Anthropic", "title": "Evaluating AI agents", "desc": "Choose representative tasks and evaluate outcomes against clear criteria."},

  {
    href: "https://coding.stormzhang.ai/", icon: "🎓", tag: "Chinese · System Tutorial", color: "#f59e0b", featured: true,
    title: "AI Coding Guide (stormzhang)",
    desc: "A Chinese-language introduction to installation, sign-in and a first coding task.",
    links: [
      { label: "GitHub Repo", href: "https://github.com/stormzhang/ai-coding-guide" }
    ]
  },
  {
    href: "https://code.claude.com/docs", icon: "📖", tag: "Official · Primary Source", color: "#d9634a",
    title: "Claude Code Official Docs",
    desc: "Check the current command syntax, authentication and settings.",
    links: [ { label: "Best Practices →", href: "https://code.claude.com/docs/en/best-practices" } ]
  },
  {
    href: "https://learn.chatgpt.com/docs/cli", icon: "📗", tag: "Official · Primary Source", color: "#0d9373",
    title: "Codex Official Docs",
    desc: "Find CLI, IDE, configuration and sign-in documentation.",
    links: [ { label: "Best Practices →", href: "https://learn.chatgpt.com/guides/best-practices" } ]
  },
  {
    href: "https://codexguide.io/paths", icon: "🚀", tag: "Practical · Learning Paths", color: "#10b981",
    title: "CodexGuide Practical Guide",
    desc: "Compare suggested project workflows and verification steps.",
    links: [ { label: "Learning Paths →", href: "https://codexguide.io/paths" } ]
  },
  {
    href: "https://blakecrosley.com/guides/claude-code", icon: "🧭", tag: "English · Practical Guide", color: "#6366f1",
    title: "Blake Crosley Guides",
    desc: "One developer’s approach to project rules, MCP tools and extensions.",
    links: [ { label: "Codex Guide →", href: "https://blakecrosley.com/guides/codex" } ]
  },
  {
    href: "https://github.com/hesreallyhim/awesome-claude-code", icon: "⭐", tag: "Resource Hub", color: "#64748b",
    title: "awesome-claude-code",
    desc: "Explore community tools. Check scope, maintenance and permissions before installing."
  }
];

/* ------------------------------------------------------------
   Learning Paths: Course roadmaps for homepage rendering.
   ------------------------------------------------------------ */
const PATHS = [
  {
    "id": "start",
    "title": "First steps",
    "desc": "Turn five meeting notes into a reliable event notice.",
    "steps": [
      {
        "href": "topics/ai-leverage-guide.en.html#map",
        "label": "Sort the notes",
        "note": "Find the changed date"
      },
      {
        "href": "topics/prompt-context-engineering.en.html#overview",
        "label": "Refine a prompt",
        "note": "Compare two replies"
      },
      {
        "href": "topics/ai-leverage-guide.en.html#writing",
        "label": "Write a notice",
        "note": "Keep internal debate out"
      },
      {
        "href": "topics/ai-leverage-guide.en.html#principles",
        "label": "Correct an error",
        "note": "Is Room 203 confirmed?"
      },
      {
        "href": "topics/ai-leverage-guide.en.html#cases",
        "label": "Update the notice",
        "note": "Check Room 305 and capacity"
      }
    ]
  },
  {
    "id": "report",
    "title": "Data and reports",
    "desc": "Turn 54 raw records into a three-slide report you can audit.",
    "steps": [
      {
        "href": "topics/workshop.en.html#clean",
        "label": "Clean the data",
        "note": "Get from 54 to 50"
      },
      {
        "href": "topics/workshop.en.html#metrics",
        "label": "Check attendance",
        "note": "Compare 56% and 65%"
      },
      {
        "href": "topics/workshop.en.html#feedback",
        "label": "Read feedback",
        "note": "Four replies, five mentions"
      },
      {
        "href": "topics/workshop.en.html#charts",
        "label": "Pick a chart",
        "note": "Counts vs. rates"
      },
      {
        "href": "topics/workshop.en.html#slides",
        "label": "Draft slides",
        "note": "Claim, evidence, action"
      },
      {
        "href": "topics/workshop.en.html#review",
        "label": "Audit the report",
        "note": "Review three claims and save"
      }
    ]
  },
  {
    "id": "research",
    "title": "Research",
    "desc": "Resolve three conflicting sources and build a traceable task board.",
    "steps": [
      {
        "href": "topics/google-ai-ecosystem.en.html#intro",
        "label": "Read the records",
        "note": "Draft, change and advice"
      },
      {
        "href": "topics/google-ai-ecosystem.en.html#ch2-2",
        "label": "Organize sources",
        "note": "Preserve dates and status"
      },
      {
        "href": "topics/google-ai-ecosystem.en.html#ch2-1",
        "label": "Check citations",
        "note": "Locate the new date"
      },
      {
        "href": "topics/google-ai-ecosystem.en.html#ch5-1",
        "label": "Test the board",
        "note": "Apply one amendment"
      }
    ]
  },
  {
    "id": "code",
    "title": "Build a web app",
    "desc": "Create a reading list that survives reloads and handles identical titles.",
    "steps": [
      {
        "href": "topics/codex-guide.en.html#setup",
        "label": "Set up",
        "note": "Check the folder"
      },
      {
        "href": "topics/codex-guide.en.html#first-task",
        "label": "Build the list",
        "note": "Save a book"
      },
      {
        "href": "topics/codex-guide.en.html#feature-workflow",
        "label": "Filter",
        "note": "Show unread only"
      },
      {
        "href": "topics/codex-guide.en.html#bug-workflow",
        "label": "Reproduce a bug",
        "note": "Track record IDs"
      },
      {
        "href": "topics/codex-guide.en.html#tool-stack",
        "label": "Test the app",
        "note": "Delete, reload and resize"
      }
    ]
  },
  {
    "id": "design",
    "title": "Design",
    "desc": "Take a travel mug page from a visual draft to a working cart.",
    "steps": [
      {
        "href": "topics/ai-ui-design-collab.en.html#cases",
        "label": "Try the page",
        "note": "Add one item"
      },
      {
        "href": "topics/gpt-image-guide.en.html#scenarios",
        "label": "Plan the image",
        "note": "Keep text separate"
      },
      {
        "href": "topics/pencil-docs-zh.en.html#components",
        "label": "Reuse a button",
        "note": "Compare instances"
      },
      {
        "href": "topics/ai-ui-design-collab.en.html#ios-web",
        "label": "Inspect the HTML",
        "note": "Trace an event"
      },
      {
        "href": "topics/ai-ui-design-collab.en.html#verify",
        "label": "Verify",
        "note": "Retry, sold out, slow clicks"
      }
    ]
  },
  {
    "id": "fix",
    "title": "Troubleshoot",
    "desc": "Find the first difference and make one reversible change.",
    "steps": [
      {
        "href": "topics/env-auth-clinic.en.html#overview",
        "label": "Capture the error",
        "note": "Note the failing step"
      },
      {
        "href": "topics/env-auth-clinic.en.html#diagnose",
        "label": "Check the setup",
        "note": "Path and version"
      },
      {
        "href": "topics/env-auth-clinic.en.html#cases",
        "label": "Test a theory",
        "note": "Look for counterevidence"
      },
      {
        "href": "topics/env-auth-clinic.en.html#reset",
        "label": "Restore and retest",
        "note": "Revert one setting"
      }
    ]
  },
  {
    "id": "ship",
    "title": "Publish",
    "desc": "Publish and roll back an event notice on your own computer.",
    "steps": [
      {
        "href": "topics/ops-basics.en.html#intro",
        "label": "Edit a notice",
        "note": "Set v2 and 15:30"
      },
      {
        "href": "topics/ai-browser-computer-use.en.html#production-sops",
        "label": "Verify",
        "note": "Time and directions"
      },
      {
        "href": "topics/ops-basics.en.html#stage4",
        "label": "Publish locally",
        "note": "Replace and roll back"
      },
      {
        "href": "topics/ops-basics.en.html#stage5",
        "label": "Find a mismatch",
        "note": "Compare draft and preview"
      }
    ]
  },
  {
    "id": "practice",
    "title": "Field guide",
    "desc": "Use a simulated cart to practice six ways to check AI-assisted work.",
    "steps": [
      {
        "href": "topics/field-guide.en.html#roles",
        "label": "Assign roles",
        "note": "Set the policy"
      },
      {
        "href": "topics/field-guide.en.html#spec",
        "label": "Write a spec",
        "note": "Set boundaries"
      },
      {
        "href": "topics/field-guide.en.html#reproduce",
        "label": "Reproduce",
        "note": "Break a copy"
      },
      {
        "href": "topics/field-guide.en.html#grade",
        "label": "Grade",
        "note": "Spot false positives"
      },
      {
        "href": "topics/field-guide.en.html#handoff",
        "label": "Hand off",
        "note": "Replay one check"
      },
      {
        "href": "topics/field-guide.en.html#reuse",
        "label": "Reuse",
        "note": "Try a different page"
      }
    ]
  }
];

const TOPICS = [
  /* shortcuts:start */
  {
    "href": "topics/shortcuts.en.html",
    "title": "AI coding shortcuts",
    "desc": "Find commands, keys and hidden features in Codex, Claude Code, Antigravity and five other coding tools. Compare undo, queues and session recovery and try a bug fix.",
    "tag": "Coding tools & models",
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
    "href": "topics/field-guide.en.html",
    "title": "AI field guide",
    "desc": "Practice scoping, testing, grading and handing off a change with one simulated cart.",
    "tag": "AI fundamentals",
    "keywords": "Addy Osmani Simon Willison Hamel Husain Antaripa Saha Meituan Ethan Mollick TDD",
    "sections": [
      {
        "id": "roles",
        "label": "Decide who does what"
      },
      {
        "id": "spec",
        "label": "Set boundaries before editing",
        "quick": true
      },
      {
        "id": "reproduce",
        "label": "Turn a reproduction into a test"
      },
      {
        "id": "grade",
        "label": "Grade the process and the result",
        "quick": true
      },
      {
        "id": "handoff",
        "label": "Leave a reproducible handoff",
        "quick": true
      },
      {
        "id": "reuse",
        "label": "Transfer a pattern to another project"
      }
    ]
  },
  /* field-guide:end */
  /* workshop:start */
  {
    "href": "topics/workshop.en.html",
    "title": "AI for work and study",
    "desc": "Work through a community event with a spreadsheet, evidence checks, a decision memo, email and slides.",
    "tag": "Work and study",
    "keywords": "Excel CSV analysis research writing chart presentation",
    "sections": [
      {
        "id": "brief",
        "label": "Turn a vague request into a five-line brief",
        "group": "Scope and evidence"
      },
      {
        "id": "sources",
        "label": "Resolve conflicting figures across sources"
      },
      {
        "id": "clean",
        "label": "Find duplicates and missing values in Excel or CSV",
        "group": "Data analysis",
        "quick": true,
        "quickLabel": "Clean data"
      },
      {
        "id": "metrics",
        "label": "Calculate attendance rates and avoid misleading averages"
      },
      {
        "id": "feedback",
        "label": "Analyze feedback without losing minority views"
      },
      {
        "id": "charts",
        "label": "Match the chart, headline and units to the decision"
      },
      {
        "id": "decision",
        "label": "Compare quotes and write a one-page decision memo",
        "group": "Decisions and communication"
      },
      {
        "id": "email",
        "label": "Turn internal notes into an email to a supplier",
        "quick": true,
        "quickLabel": "Email"
      },
      {
        "id": "slides",
        "label": "Build a three-slide proposal with takeaway titles",
        "quick": true,
        "quickLabel": "Slides"
      },
      {
        "id": "study",
        "label": "Use AI as a tutor and check what you can do on your own",
        "group": "Recall and review"
      },
      {
        "id": "review",
        "label": "Review the full report and save reusable checks"
      }
    ]
  },
  /* workshop:end */
  {
    href: "topics/ai-browser-computer-use.en.html", icon: "🌐", tag: "Automation & Agents", color: "#2563eb",
    title: "Browser and desktop testing with AI",
    desc: "Reproduce a browser issue step by step. Check search, navigation and controls, then turn the sequence into a repeatable test.",
    keywords: "Playwright browser UI desktop E2E QA 自动化 测试 浏览器 桌面",
    sections: [
  {
    "id": "overview",
    "label": "Try Skydive on a practice page",
    "group": "Start a check"
  },
  {
    "id": "architecture-duel",
    "label": "When to inspect structure or use a screenshot"
  },
  {
    "id": "best-companions",
    "label": "Choosing a tool for a repeatable task",
    "group": "Choose a tool"
  },
  {
    "id": "stagehand-deep",
    "label": "Turning exploration into a stable check"
  },
  {
    "id": "browser-use-deep",
    "label": "Give an agent a stopping condition"
  },
  {
    "id": "agentql-crawl4ai",
    "label": "Collect evidence from a page"
  },
  {
    "id": "codex-tutorial",
    "label": "Ask Codex to reproduce an issue",
    "group": "Delegate a task"
  },
  {
    "id": "claude-mcp-tutorial",
    "label": "Check a page with Claude Code"
  },
  {
    "id": "tips-and-hacks",
    "label": "Waiting, pop-ups and downloads",
    "group": "Common interactions"
  },
  {
    "id": "auth-persistence",
    "label": "Sign-in and manual handoff"
  },
  {
    "id": "context-distillation",
    "label": "Keep the evidence concise"
  },
  {
    "id": "anti-bot-shadowdom",
    "label": "A button is missing or obscured"
  },
  {
    "id": "execution-modes",
    "label": "Local, cloud or continuous integration",
    "group": "Design a test"
  },
  {
    "id": "use-case-matrix",
    "label": "Choose evidence by role"
  },
  {
    "id": "strategic-playbooks",
    "label": "Pick cases that can reveal a defect"
  },
  {
    "id": "production-sops",
    "label": "Check a release in the browser"
  },
  {
    "id": "safety-sandboxing",
    "label": "Repeat a test without affecting real data",
    "group": "Practice and diagnose"
  },
  {
    "id": "faq-resources",
    "label": "Troubleshoot a failed run"
  }
]
  },
  {
    href: "topics/pencil-docs-zh.en.html", icon: "📘", tag: "Design & creation", color: "#5b5bf6",
    title: "Pencil documentation",
    desc: "Set up pen.dev, connect an AI tool through MCP and work with .pen files. Look up variables, components, exports and common errors.",
    keywords: "pencil design pen files components variables shortcuts installation activation import export cli canvas",
    sections: [
  {
    "id": "installation",
    "label": "Installation",
    "group": "Getting Started"
  },
  {
    "id": "authentication",
    "label": "Check the pen.dev and provider accounts"
  },
  {
    "id": "ai-integration",
    "label": "Connect Claude Code or Codex via MCP"
  },
  {
    "id": "pen-files",
    "label": ".pen Files",
    "group": "Core Concepts"
  },
  {
    "id": "design-as-code",
    "label": "Design as Code"
  },
  {
    "id": "interface",
    "label": "pen.dev Interface"
  },
  {
    "id": "variables",
    "label": "Variables"
  },
  {
    "id": "components",
    "label": "Two buttons, one reusable component"
  },
  {
    "id": "slots",
    "label": "Slots"
  },
  {
    "id": "code-on-canvas",
    "label": "Code on Canvas"
  },
  {
    "id": "design-libraries",
    "label": "Design Libraries"
  },
  {
    "id": "import-export",
    "label": "Import & Export"
  },
  {
    "id": "shortcuts",
    "label": "Keyboard Shortcuts"
  },
  {
    "id": "design-to-code",
    "label": "Design ↔ Code",
    "group": "Design & Code"
  },
  {
    "id": "troubleshooting",
    "label": "Troubleshooting",
    "group": "Troubleshooting"
  },
  {
    "id": "pen-format",
    "label": "The .pen Format",
    "group": "Developers"
  },
  {
    "id": "pencil-cli",
    "label": "Export PNG and PDF with the pen.dev CLI"
  }
]
  },
  {
    href: "topics/pencil-claude-code-best-practices.en.html", icon: "⚡", tag: "Design & creation", color: "#0ea5e9",
    title: "Pencil × Claude Code",
    desc: "Connect a .pen canvas to Claude Code. Share a selection, reuse existing components and compare the implementation with the design.",
    keywords: "pencil claude workflow prompt design system pitfalls cases best practices",
    sections: [
  {
    "id": "intro",
    "label": "Why pen.dev + Claude Code",
    "group": "Introduction"
  },
  {
    "id": "setup",
    "label": "Standard Environment Setup",
    "group": "Getting Started"
  },
  {
    "id": "workflows",
    "label": "Four Core Workflows"
  },
  {
    "id": "prompts",
    "label": "Practical Prompt Templates",
    "group": "Practice"
  },
  {
    "id": "design-system",
    "label": "Design System Engineering"
  },
  {
    "id": "prompt-patterns",
    "label": "Efficient Prompt Patterns"
  },
  {
    "id": "advanced",
    "label": "Advanced Techniques",
    "group": "Advanced"
  },
  {
    "id": "pitfalls",
    "label": "Pitfalls Checklist"
  },
  {
    "id": "cases",
    "label": "Real-world Case Studies"
  },
  {
    "id": "resources",
    "label": "Resources & References",
    "group": "Appendix"
  }
]
  },
  {
    href: "topics/ai-ui-design-collab.en.html", icon: "🎨", tag: "Design & creation", color: "#7c3aed",
    title: "AI & UI design workflows",
    desc: "Map a design to existing components and design tokens. Test the add-to-cart flow, including slow responses, failures and narrow screens.",
    keywords: "figma pencil.dev stitch galileo v0 claude code codex mcp design token variables compose material3 theme android visual regression paparazzi roborazzi screenshots collaboration design system",
    sections: [
  {
    "id": "intro",
    "label": "What a screenshot cannot tell you",
    "group": "Introduction"
  },
  {
    "id": "map",
    "label": "Choose a tool for your design source",
    "group": "Tool Map"
  },
  {
    "id": "consume",
    "label": "Read a design with MCP, screenshots and tokens"
  },
  {
    "id": "pipeline",
    "label": "Android End-to-End: Five-Step Pipeline",
    "group": "Android End-to-End"
  },
  {
    "id": "tokens",
    "label": "Figma → Material 3 Token: A Standard Bridge"
  },
  {
    "id": "compose",
    "label": "Compose Code Gen & Write-back: AI UI Mod Disciplines"
  },
  {
    "id": "verify",
    "label": "Verify the cart in five states",
    "group": "Quality & Regression"
  },
  {
    "id": "sync",
    "label": "Track one design change through the code"
  },
  {
    "id": "cases",
    "label": "Test the travel mug cart",
    "group": "Practice"
  },
  {
    "id": "antipatterns",
    "label": "Ten UI failures and how to fix them"
  },
  {
    "id": "prompts",
    "label": "Six design handoff prompts",
    "group": "Appendix"
  },
  {
    "id": "ios-web",
    "label": "Trace the button on Web, iOS and Android"
  },
  {
    "id": "resources",
    "label": "Resources and Sources Index"
  }
]
  },
  {
    href: "topics/claude-code-guide.en.html", icon: "⛏️", tag: "Coding tools & models", color: "#d9634a",
    title: "Claude Code guide",
    desc: "Work through a reading list and an existing project. Check Claude Code settings, account access, project rules, model providers and regression tests.",
    keywords: "claude code settings.json authentication permissions model skills hooks MCP",
    meta: ["2026-12-21", "settings.json", "Official sources"],
    sections: [
  {
    "id": "mental-model",
    "label": "Context, tools and execution location",
    "group": "Getting started"
  },
  {
    "id": "learning-paths",
    "label": "Choose your starting point"
  },
  {
    "id": "golden-rules",
    "label": "Five working principles"
  },
  {
    "id": "whats-new",
    "label": "Recent changes and version boundaries"
  },
  {
    "id": "setup",
    "label": "Install and verify"
  },
  {
    "id": "first-task",
    "label": "Build a small reading list"
  },
  {
    "id": "commands",
    "label": "Command reference",
    "quick": true,
    "quickLabel": "Claude Code guide · Command reference"
  },
  {
    "id": "shortcuts",
    "label": "Input and shortcuts"
  },
  {
    "id": "official-practice",
    "label": "Write a task with a testable outcome",
    "group": "Workflows and practice"
  },
  {
    "id": "community-practice",
    "label": "Reduce rework with a second pass"
  },
  {
    "id": "safe-change-workflow",
    "label": "Change an existing project safely"
  },
  {
    "id": "scratchpad-workflow",
    "label": "Resume a task with a short work log"
  },
  {
    "id": "extensions",
    "label": "Choose extensions by need"
  },
  {
    "id": "skills-hooks",
    "label": "Skills, hooks, MCP and subagents"
  },
  {
    "id": "skill-engineering",
    "label": "Create and evaluate a reusable review skill"
  },
  {
    "id": "subscription-quotas",
    "label": "Usage, costs and context"
  },
  {
    "id": "model-cost",
    "label": "Compare models on a real workload"
  },
  {
    "id": "vision-artifacts-guide",
    "label": "Images, artifacts and computer use"
  },
  {
    "id": "playbook",
    "label": "Eight engineering scenarios"
  },
  {
    "id": "bug-workflow",
    "label": "Trace a bug from a reproducible example"
  },
  {
    "id": "feature-workflow",
    "label": "Add an unread filter to the reading list"
  },
  {
    "id": "existing-code-lab",
    "label": "Lab: add a discount without breaking callers"
  },
  {
    "id": "design-workflow",
    "label": "Turn a Figma frame into a working page"
  },
  {
    "id": "pencil-workflow",
    "label": "Connect pen.dev and check a design change"
  },
  {
    "id": "tool-stack",
    "label": "Combine Git, the terminal and browser checks"
  },
  {
    "id": "context",
    "label": "Context and memory",
    "group": "Configuration and accounts"
  },
  {
    "id": "project-rules",
    "label": "CLAUDE.md for recurring project conventions"
  },
  {
    "id": "claude-memory",
    "label": "Decide where instructions belong"
  },
  {
    "id": "permissions",
    "label": "Permissions, rules and sandbox"
  },
  {
    "id": "config-auth",
    "label": "Settings and authentication"
  },
  {
    "id": "config-examples",
    "label": "A reversible settings exercise"
  },
  {
    "id": "settings-lab",
    "label": "Test settings precedence and recovery"
  },
  {
    "id": "account-switch",
    "label": "Switch accounts and check the billing route"
  },
  {
    "id": "third-party-models",
    "label": "Try DeepSeek, Kimi or OpenRouter"
  },
  {
    "id": "ecosystem",
    "label": "Working with Codex and other tools"
  },
  {
    "id": "troubleshooting",
    "label": "Diagnose a failure by its symptoms",
    "group": "Troubleshooting and reference"
  },
  {
    "id": "config-debug",
    "label": "Find the setting that actually changed"
  },
  {
    "id": "pitfalls",
    "label": "Common pitfalls"
  },
  {
    "id": "claude-recovery",
    "label": "Plan, resume or roll back a change"
  },
  {
    "id": "automation",
    "label": "Run one job before starting a batch"
  },
  {
    "id": "team-quality",
    "label": "Measure a workflow before expanding it"
  },
  {
    "id": "templates",
    "label": "A reusable task brief"
  },
  {
    "id": "hidden-config",
    "label": "Local diagnostics"
  },
  {
    "id": "resources",
    "label": "Sources and verification scope"
  }
]
  },
  {
    href: "topics/codex-guide.en.html", icon: "🟢", tag: "Coding tools & models", color: "#0d9373",
    title: "Codex guide",
    desc: "Build a reading list, configure Codex, change accounts and test a model provider. Compare Skydive, task voice, Persistent mode and Your dot.",
    keywords: "codex config.toml model_provider requires_openai_auth base_url env_key responses profile permissions MCP",
    meta: ["2026-12-21", "config.toml", "Official sources"],
    sections: [
  {
    "id": "overview",
    "label": "Clients, execution locations and models",
    "group": "Getting started"
  },
  {
    "id": "learning-paths",
    "label": "Four learning routes"
  },
  {
    "id": "setup",
    "label": "Installation and first sign-in"
  },
  {
    "id": "first-task",
    "label": "Build a small reading list"
  },
  {"id": "skydive", "label": "Skydive and voice in Codex", "quick": true, "quickLabel": "Skydive"},
  {
    "id": "whats-new",
    "label": "What changed in this update"
  },
  {
    "id": "commands",
    "label": "CLI and interactive commands",
    "quick": true,
    "quickLabel": "CLI and interactive commands"
  },
  {
    "id": "official-practice",
    "label": "Write a task with a testable outcome",
    "group": "Working effectively"
  },
  {
    "id": "community-practice",
    "label": "Reduce rework with a second pass"
  },
  {
    "id": "methodology",
    "label": "Small, verifiable implementation"
  },
  {
    "id": "context",
    "label": "Keep the right context across sessions"
  },
  {
    "id": "project-rules",
    "label": "AGENTS.md for recurring project conventions"
  },
  {
    "id": "memory-system",
    "label": "Instructions, memory and history"
  },
  {
    "id": "permissions",
    "label": "Choose the smallest useful permission scope"
  },
  {
    "id": "sandbox",
    "label": "Sandboxing and approvals"
  },
  {
    "id": "skills-mcp",
    "label": "Skills, MCP, plugins and hooks"
  },
  {
    "id": "extensions",
    "label": "Pick one extension for the problem"
  },
  {
    "id": "long-tasks",
    "label": "Long tasks and delegation"
  },
  {
    "id": "automation",
    "label": "Persistent mode and repeatable automation"
  },
  {
    "id": "remote-work",
    "label": "Locate changes across computers and worktrees"
  },
  {
    "id": "dots",
    "label": "Your dot and Codex: follow a release",
    "quick": true,
    "quickLabel": "Your dot and Codex"
  },
  {
    "id": "config-auth",
    "label": "Config 1 · Files, precedence & syntax",
    "group": "Configuration and accounts"
  },
  {
    "id": "config-provider",
    "label": "Config 2 · Providers & endpoints",
    "quick": true,
    "quickLabel": "Config 2 · Providers & endpoints"
  },
  {
    "id": "config-login",
    "label": "Config 3 · Login & credentials"
  },
  {
    "id": "account-switch",
    "label": "Switch accounts or billing routes"
  },
  {
    "id": "config-examples",
    "label": "Config 4 · Seven configuration recipes"
  },
  {
    "id": "profiles",
    "label": "Switch task settings with a named profile"
  },
  {
    "id": "third-party-models",
    "label": "Connect DeepSeek, Kimi or OpenRouter"
  },
  {
    "id": "config-behavior",
    "label": "Config 5 · Models, permissions & tools"
  },
  {
    "id": "config-reference",
    "label": "Configuration field archive · Oct 2026",
    "quick": true,
    "quickLabel": "Config 6 · Complete field lookup"
  },
  {
    "id": "config-debug",
    "label": "Config 7 · Troubleshooting & sources"
  },
  {
    "id": "troubleshooting",
    "label": "Diagnose a failure by its symptoms"
  },
  {
    "id": "model-cost",
    "label": "Choose Sol, Astra and reasoning effort",
    "group": "Practice and reference"
  },
  {
    "id": "subscription-quotas",
    "label": "Subscription, API and context"
  },
  {
    "id": "bug-workflow",
    "label": "Trace a bug from a reproducible example"
  },
  {
    "id": "feature-workflow",
    "label": "Add an unread filter to the reading list"
  },
  {
    "id": "design-workflow",
    "label": "Turn a Figma frame into a working page"
  },
  {
    "id": "pencil-workflow",
    "label": "Connect pen.dev and check a design change"
  },
  {
    "id": "tool-stack",
    "label": "Combine Git, the terminal and browser checks"
  },
  {
    "id": "best-practices",
    "label": "Task and acceptance templates"
  },
  {
    "id": "image-guide",
    "label": "Image-task boundaries"
  },
  {
    "id": "playbook",
    "label": "Engineering workflows"
  },
  {
    "id": "hidden-config",
    "label": "Environment checks and pitfalls"
  },
  {
    "id": "resources",
    "label": "Official resources and validation limits"
  }
]
  },
  {
    href: "topics/gpt-image-guide.en.html", icon: "🎨", tag: "Design & creation", color: "#7c3aed",
    title: "GPT image generation",
    desc: "Create a prompt for a poster or product image. Check typography, composition and visual consistency, then revise one detail at a time.",
    keywords: "image generation dall-e gpt-4o prompt style text rendering image editing transparent background png ghibli pixel art logo design ui ecommerce product infographic social media stickers copyright safety midjourney stable diffusion comparison character consistency seed custom gpt image 2.0 2.5",
    sections: [
  {
    "id": "evolution",
    "label": "GPT-Image-2.6 Flare or Sunburst?",
    "group": "Cognition & Evolution"
  },
  {
    "id": "subscription",
    "label": "Check usage and cost"
  },
  {
    "id": "prompt-framework",
    "label": "Describe the subject and the composition",
    "group": "Prompt Engineering"
  },
  {
    "id": "prompt-advanced",
    "label": "Advanced Prompting Techniques"
  },
  {
    "id": "style-control",
    "label": "Style Control & Visual Lexicon",
    "quick": true,
    "quickLabel": "Style Vocabulary Quickref",
    "group": "Style & Control"
  },
  {
    "id": "text-rendering",
    "label": "Keep labels and prices accurate"
  },
  {
    "id": "image-editing",
    "label": "Change only the background",
    "group": "Image Editing"
  },
  {
    "id": "consistency",
    "label": "Character and style consistency"
  },
  {
    "id": "scenarios",
    "label": "Product image exercise and 16 prompts",
    "quick": true,
    "quickLabel": "Scenario Prompt Templates",
    "group": "Production Scenarios"
  },
  {
    "id": "expert-tricks",
    "label": "Practical control techniques"
  },
  {
    "id": "comparison",
    "label": "Compare tools on the same task",
    "group": "Comparison & Compliance"
  },
  {
    "id": "safety-copyright",
    "label": "Check before delivery"
  },
  {
    "id": "resources",
    "label": "Resource Index & Further Reading"
  }
]
  },
  {
    href: "topics/env-auth-clinic.en.html", icon: "🚑", tag: "Troubleshooting", color: "#e11d48",
    title: "Environment and login help",
    desc: "Trace a login, billing or configuration problem in Claude Code or Codex. Test one change and verify the original task.",
    keywords: "login error environment variables switch computer multi-account shared subscription invalid api key 401 403 429 529 rate limit quota usage limit auth credentials reset fix troubleshoot diagnose keychain proxy ssh container ci token vs code windows node version case study credit balance wsl econnreset timeout",
    meta: ["Reviewed 2026-12-21", "Claude Code 2.1.353", "Codex CLI 0.179.0"],
    sections: [
  {
    "id": "overview",
    "label": "Where did it first fail?",
    "group": "First checks"
  },
  {
    "id": "diagnose",
    "label": "Check the host, program and settings"
  },
  {
    "id": "claude-cred",
    "label": "Claude Code still uses an API key",
    "group": "Claude Code"
  },
  {
    "id": "claude-config",
    "label": "Which Claude setting took effect?"
  },
  {
    "id": "claude-er",
    "label": "Claude Code errors, limits and missing tools"
  },
  {
    "id": "codex-cred",
    "label": "Codex signed in to the wrong account",
    "group": "Codex"
  },
  {
    "id": "codex-config",
    "label": "Codex ignores config.toml or a profile"
  },
  {
    "id": "codex-er",
    "label": "Codex errors, timeouts and approvals"
  },
  {
    "id": "shared",
    "label": "An unfamiliar account on a shared computer",
    "group": "Devices and remote access"
  },
  {
    "id": "machines",
    "label": "Move a project to a new computer"
  },
  {
    "id": "headless",
    "label": "Sign in over SSH, in a container or in CI"
  },
  {
    "id": "cases",
    "label": "Four ways to test a diagnosis",
    "group": "Worked examples"
  },
  {
    "id": "reset",
    "label": "Undo one change and verify recovery",
    "group": "Recovery and reference"
  },
  {
    "id": "map",
    "label": "Command and configuration reference"
  }
]
  },
  {
    href: "topics/android-crash-anr.en.html", icon: "⚡", tag: "Troubleshooting", color: "#65a30d",
    title: "Android Crash & ANR",
    desc: "Read Android stack traces and thread snapshots, investigate native crashes, and use test cases to verify a suspected cause.",
    keywords: "android anr crash stability firebase play console native stack trace logs triage",
    sections: [
  {
    "id": "overview",
    "label": "Overview & Methodology",
    "group": "Basics · Build the Map"
  },
  {
    "id": "read-crash",
    "label": "Lesson 1: Read a Crash"
  },
  {
    "id": "crash-catalog",
    "label": "Crash Catalog & Cures",
    "group": "Advanced · Categorized Fixes"
  },
  {
    "id": "anr",
    "label": "Deep Dive into ANR: Tracing from Main Thread Snapshot to the Blocking Source"
  },
  {
    "id": "native",
    "label": "Native Crash: From Signal to Source Line"
  },
  {
    "id": "toolbox",
    "label": "Toolbox & Usage: Ask Where the Evidence Is First",
    "group": "Armory"
  },
  {
    "id": "consoles",
    "label": "Play Console & Firebase: Two Lenses on Production Issues"
  },
  {
    "id": "device-data",
    "label": "Test Device Data Export: Take the Full Accident Scene With You"
  },
  {
    "id": "detective",
    "label": "Intractable Issue Detective Work: Turning the Unobservable into the Verifiable",
    "group": "Expert · Difficulties & AI"
  },
  {
    "id": "ai-method",
    "label": "AI Integration: Evidence Quality Determines Triage Ceiling"
  },
  {
    "id": "ai-workflow",
    "label": "AI Workflows and Original crash-triage Skill"
  },
  {
    "id": "governance",
    "label": "Governance System: From Firefighting to Stability Compound Interest"
  }
]
  },
  {
    href: "topics/ai-leverage-guide.en.html", icon: "🧭", tag: "AI fundamentals", color: "#7c3aed",
    title: "Getting started with AI",
    desc: "Turn meeting notes into a checklist and a notice. Learn how to check facts, flag missing details and adapt the same input for different readers.",
    keywords: "what can ai do efficiency scenarios writing documentation weekly report research learning data analysis automation life mindset prompt pitfalls beginner learn ai choose tools comparison gemini chatgpt claude codex deep research vibe coding",
    sections: [
  {
    "id": "map",
    "label": "Turn five notes into a checklist",
    "group": "First steps"
  },
  {
    "id": "matrix",
    "label": "Which AI task is worth trying first?"
  },
  {
    "id": "coding",
    "label": "Plan and test a small code change",
    "group": "Everyday tasks"
  },
  {
    "id": "writing",
    "label": "Write for attendees and organizers"
  },
  {
    "id": "research",
    "label": "Check a source and test your understanding"
  },
  {
    "id": "data-auto",
    "label": "Check totals before automating"
  },
  {
    "id": "life",
    "label": "Plan everyday tasks with real constraints"
  },
  {
    "id": "tools",
    "label": "Choose for task and environment",
    "group": "Choose a tool"
  },
  {
    "id": "principles",
    "label": "Fix two unsupported claims",
    "group": "Check your work"
  },
  {
    "id": "cases",
    "label": "How many seats are left?"
  },
  {
    "id": "learning-path",
    "label": "Turn one success into a repeatable task",
    "group": "Reuse and practice"
  },
  {
    "id": "resources",
    "label": "Guides, studies and worked examples"
  }
]
  },
  {
    href: "topics/prompt-context-engineering.en.html", icon: "🎯", tag: "AI fundamentals", color: "#0891b2",
    title: "Prompt & context engineering",
    desc: "Compare prompts on the same source material. Set output requirements, choose relevant documents and test how a change affects difficult examples.",
    keywords: "prompt context engineering few-shot cot chain of thought xml role prefill json structured outputs system prompt claude.md agents.md compression subagents templates hallucination eval anti-patterns attention multimodal vision rag citations gpt gemini model differences token economics caching cost injection security owasp cases versioning a/b testing model routing litellm routellm cascade",
    sections: [
  {
    "id": "overview",
    "label": "Compare two prompts on the same notes",
    "group": "Cognition"
  },
  {
    "id": "basics",
    "label": "Seven ways to improve a request",
    "group": "Techniques"
  },
  {
    "id": "structured",
    "label": "Check both JSON and its meaning"
  },
  {
    "id": "multimodal",
    "label": "Did the model read the last row?"
  },
  {
    "id": "models",
    "label": "Adapt prompts to the model",
    "group": "Scenarios & Model Differences"
  },
  {
    "id": "rag",
    "label": "RAG Scenario Prompts: Keeping the Model Honest to Retrieved Materials"
  },
  {
    "id": "context",
    "label": "Core of Context Engineering: Attention is a Scarce Resource",
    "group": "Engineering"
  },
  {
    "id": "agentic",
    "label": "Agentic Context: Keeping Long Tasks from \"Amnesia\""
  },
  {
    "id": "cost",
    "label": "Measure cost per accepted answer"
  },
  {
    "id": "routing",
    "label": "Model routing: evaluate first"
  },
  {
    "id": "security",
    "label": "Separate document content from actions"
  },
  {
    "id": "cases",
    "label": "Six rewrites and their acceptance tests",
    "group": "Practice"
  },
  {
    "id": "templates",
    "label": "12 prompts you can adapt"
  },
  {
    "id": "eval",
    "label": "Check a revision against earlier examples"
  },
  {
    "id": "antipatterns",
    "label": "Anti-pattern Bestiary: The Most Widespread Prompt Placebos"
  },
  {
    "id": "tools",
    "label": "Where to Put What in Claude Code / Codex",
    "group": "Implementation"
  },
  {
    "id": "resources",
    "label": "Resource Index"
  }
]
  },
  {
    href: "topics/ai-capability-expansion.en.html", icon: "🧗", tag: "AI fundamentals", color: "#ea580c",
    title: "Extending AI capabilities",
    desc: "Use a small project to apply familiar techniques in a new field. Compare approaches, test the result and identify where an analogy breaks down.",
    keywords: "full-stack transition expansion boundary mobile android ios web backend server indie developer solopreneur one-person company learning method methodology cross-domain mapping",
    sections: [
  {
    "id": "mindset",
    "label": "Choose a skill you can test",
    "group": "Mindset & Methodology"
  },
  {
    "id": "engine",
    "label": "Five steps from example to independent work"
  },
  {
    "id": "mapping",
    "label": "Find where an analogy breaks"
  },
  {
    "id": "case-studies",
    "label": "Build a web page or a backend",
    "group": "End-to-End Cases"
  },
  {
    "id": "indie",
    "label": "Scope a one-person project",
    "group": "Deepening"
  },
  {
    "id": "learning-system",
    "label": "Test yourself after a break"
  },
  {
    "id": "pitfalls",
    "label": "Signs that you still need the assistant"
  },
  {
    "id": "resources",
    "label": "References and practice material",
    "group": "Resources"
  }
]
  },
  {
    href: "topics/toolchain-changelog.en.html", icon: "📅", tag: "Changelog", color: "#b45309",
    title: "AI tools changelog",
    desc: "Check release notes for changes that affect your setup. Compare versions and rollout dates, test the same task and plan a rollback.",
    keywords: "update changes version changelog release notes upgrade breaking change new features deprecated migration opus 5 sonnet 5 gpt-5.6 subtask fork permission mode manual latest timing",
    sections: [
  {
    "id": "how-to-read",
    "label": "How to use release notes"
  },
  {
    "id": "breaking",
    "label": "Current updates and migrations",
    "quick": true,
    "quickLabel": "Breaking Changes Lookup"
  },
  {
    "id": "m2026-09",
    "label": "Official release sources"
  },
  {
    "id": "method",
    "label": "Upgrade and rollback checks"
  }
]
  },
  {
    href: "topics/ops-basics.en.html", icon: "🛠️", tag: "Engineering basics", color: "#a16207",
    title: "Servers, networking & deployment",
    desc: "Preview a local page and verify a release. Diagnose stale content by checking ports, file paths and the version served, then practise rolling back.",
    keywords: "server operations deployment network linux vps ssh systemd nginx reverse proxy https tls ssl certbot let's encrypt dns firewall ufw security group github actions ci cd process hosting ports package manager apt dnf apk permissions sudo chmod chown docker container keys env environment variables troubleshooting 502 504 ssh connection failed disk full oom ssl expired pitfalls indie developer full-stack basics 101 foundation",
    sections: [
  {
    "id": "intro",
    "label": "Edit an event announcement locally",
    "group": "Intro"
  },
  {
    "id": "roadmap",
    "label": "Five-Stage Roadmap",
    "group": "Roadmap"
  },
  {
    "id": "stage1",
    "label": "R1 · Status Inventory"
  },
  {
    "id": "stage2",
    "label": "R2 · Linux Foundation"
  },
  {
    "id": "stage3",
    "label": "R3 · Network Backbone"
  },
  {
    "id": "stage4",
    "label": "Practice a release and rollback"
  },
  {
    "id": "stage5",
    "label": "Why does the old time still appear?"
  },
  {
    "id": "m1-1",
    "label": "1.1 What is a \"Server\"",
    "group": "Module 1 · Linux"
  },
  {
    "id": "m1-2",
    "label": "1.2 Three Abstract Concepts: File System, Processes, Ports"
  },
  {
    "id": "m1-3",
    "label": "1.3 SSH is Not Just \"Remote Login\""
  },
  {
    "id": "m1-4",
    "label": "1.4 Package Manager Cheat Sheet"
  },
  {
    "id": "m1-5",
    "label": "1.5 Permissions and Users"
  },
  {
    "id": "m2-1",
    "label": "2.1 One Picture to Understand HTTP → TCP → IP → Network Card",
    "group": "Module 2a · Concept Basics"
  },
  {
    "id": "m2-2",
    "label": "2.2 DNS Complete Picture: How directory assistance works"
  },
  {
    "id": "m2-3",
    "label": "2.3 HTTPS / TLS / Let's Encrypt"
  },
  {
    "id": "m2-4",
    "label": "2.4 Reverse Proxy: Why Nginx is the Swiss Army Knife"
  },
  {
    "id": "m2-5",
    "label": "2.5 Firewall: Why 80/443 work but others don't"
  },
  {
    "id": "m2-6",
    "label": "2.6 Common Attack Vectors Cheat Sheet"
  },
  {
    "id": "m2-7",
    "label": "2.7 Ports Explained: Apartment Numbers",
    "group": "Module 2b · Workflow"
  },
  {
    "id": "m2-8",
    "label": "2.8 Local Services: 127.0.0.1 vs 0.0.0.0"
  },
  {
    "id": "m2-9",
    "label": "2.9 VPN and Proxy: Differentiating four \"bypass\" postures"
  },
  {
    "id": "m2-10",
    "label": "2.10 Public / Private Network / NAT: The Security Guard's Job"
  },
  {
    "id": "m2-11",
    "label": "2.11 Network Debugging Commands Family Portrait: Troubleshooting Toolbox",
    "group": "Module 2c · Tool Evolution"
  },
  {
    "id": "m2-12",
    "label": "2.12 HTTP/2 and HTTP/3 Evolution: Why upgrade protocols"
  },
  {
    "id": "m2-13",
    "label": "2.13 IPv6 Primer: 128-bit addresses, enough for every grain of sand"
  },
  {
    "id": "m3-1",
    "label": "3.1 7-Step Deployment Pipeline",
    "group": "Module 3 · Deployment"
  },
  {
    "id": "m3-2",
    "label": "3.2 systemd Process Hosting: Stop Node from dying when SSH closes"
  },
  {
    "id": "m3-3",
    "label": "3.3 Nginx Reverse Proxy Practical Configuration Template"
  },
  {
    "id": "m3-4",
    "label": "3.4 Docker Minimum Essential Set"
  },
  {
    "id": "m3-5",
    "label": "3.5 GitHub Actions Auto-Deployment"
  },
  {
    "id": "m3-6",
    "label": "3.6 Environment Variables / Secrets Management / The right way to use .env"
  },
  {
    "id": "appA",
    "label": "First checks for five deployment failures",
    "quick": true,
    "quickLabel": "30-Sec Troubleshooting",
    "group": "Appendix"
  },
  {
    "id": "appB",
    "label": "Recommended Resources"
  },
  {
    "id": "appC",
    "label": "Glossary Cheat Sheet"
  }
]
  },
  {
    href: "topics/google-ai-ecosystem.en.html", icon: "🌐", tag: "Coding tools & models", color: "#1a73e8",
    title: "Google AI ecosystem",
    desc: "Check conflicting notes with Gemini Notebook, trace the evidence for each decision and test a filterable task board. Try the Gemini API examples.",
    keywords: "google antigravity agy notebooklm ai studio gemini canvas sketch agents agentic cli ide sdk slash commands subagent planning mode sandbox python sdk source grounding 2m context podcast generation pipeline",
    sections: [
  {
    "id": "intro",
    "label": "Three sources, one decision log"
  },
  {
    "id": "ch1-1",
    "label": "Call Gemini Helium and check model changes"
  },
  {
    "id": "ch1-2",
    "label": "Caching: measure hits and total cost"
  },
  {
    "id": "ch1-3",
    "label": "Structured output and validation",
    "quick": true,
    "quickLabel": "Structured Outputs Guide"
  },
  {
    "id": "ch2-1",
    "label": "Gemini Notebook (formerly NotebookLM) · Verify citations"
  },
  {
    "id": "ch2-2",
    "label": "Separate drafts, decisions and suggestions"
  },
  {
    "id": "ch2-3",
    "label": "Audio overviews and learning"
  },
  {
    "id": "ch3-1",
    "label": "Build a filterable board in Canvas"
  },
  {
    "id": "ch4-1",
    "label": "Antigravity: move into implementation"
  },
  {
    "id": "ch-error",
    "label": "Error handling and data governance"
  },
  {
    "id": "ch5-1",
    "label": "Test the board with one new decision"
  }
]
  },
  {
    href: "topics/antigravity-usage.en.html", icon: "🛸", tag: "Coding tools & models", color: "#8b5cf6",
    title: "Antigravity guide",
    desc: "Choose a desktop, CLI or IDE workflow, sign in and check permissions. Learn how to verify a task and diagnose common failures.",
    keywords: "antigravity agy ide cli sdk google gemini subagents mcp custom skill rule plugin sandbox bypass reactive wakeup",
    sections: [
  {
    "id": "sec1",
    "label": "Choose a surface"
  },
  {
    "id": "sec2",
    "label": "Install and sign in"
  },
  {
    "id": "sec3",
    "label": "Everyday CLI operations",
    "quick": true,
    "quickLabel": "AGY Commands Cheat Sheet"
  },
  {
    "id": "sec4",
    "label": "Settings and extensions"
  },
  {
    "id": "sec5",
    "label": "Background and headless work"
  },
  {
    "id": "sec7",
    "label": "Permissions, sandbox, and usage"
  },
  {
    "id": "sec8",
    "label": "Troubleshoot by symptom",
    "quick": true,
    "quickLabel": "AGY Emergency Room"
  },
  {
    "id": "sec9",
    "label": "A verifiable task workflow"
  }
]
  },
  {
    href: "topics/grok-ecosystem-guide.en.html", icon: "𝕏", tag: "Coding tools & models", color: "#d97706",
    title: "Grok & xAI guide",
    desc: "Verify a claim against original posts on X. Choose between Grok chat, Grok Bot, Grok Build and API calls, and check the results.",
    keywords: "xai grok grok3 grok4 grokbuild build colossus x search grounding think deepsearch reasoning function calling prompt caching agent swarm memphis",
    sections: [
  {
    "id": "intro",
    "label": "Four surfaces and their uses"
  },
  {
    "id": "ch1-1",
    "label": "Choose and evaluate models"
  },
  {
    "id": "ch1-2",
    "label": "X search and fact checking",
    "quick": true,
    "quickLabel": "Real-Time X Search Guide"
  },
  {
    "id": "ch1-3",
    "label": "Define and verify research"
  },
  {
    "id": "ch2-1",
    "label": "Grok Bot: ongoing roles"
  },
  {
    "id": "ch2-3",
    "label": "Shared computers and authorization"
  },
  {
    "id": "ch2-4",
    "label": "Skills and routines"
  },
  {
    "id": "ch3-1",
    "label": "Grok Build: terminal coding"
  },
  {
    "id": "ch3-3",
    "label": "API access, caching, and billing"
  },
  {
    "id": "ch4-2",
    "label": "Tool calls require validation"
  },
  {
    "id": "ch4-4",
    "label": "Example: research and review"
  },
  {
    "id": "ch5-3",
    "label": "Reusable task brief"
  },
  {
    "id": "ch6-1",
    "label": "Errors and diagnostic order"
  },
  {
    "id": "sub-quotas",
    "label": "Plans and usage"
  },
  {
    "id": "grok-imagine",
    "label": "Images and video"
  },
  {
    "id": "ch7-1",
    "label": "Sources and learning order"
  }
]
  },
  {
    href: "topics/docker/01-intro.en.html", icon: "🐳", tag: "Engineering basics", color: "#0284c7",
    title: "Docker: basics to deployment",
    desc: "Learn images, containers, storage, networking and Compose in 35 lessons.",
    keywords: "docker container image registry dockerfile compose deployment microservices environment basics zero-basis tutorial volume wsl2 network cgroups healthcheck multi-stage",
    sections: [
  {
    "id": "",
    "href": "topics/docker/01-intro.en.html",
    "label": "01. Prologue: Xiao Ming's Dilemma"
  },
  {
    "id": "",
    "href": "topics/docker/02-what-is-docker.en.html",
    "label": "02. Understanding Docker via \"Moving House\""
  },
  {
    "id": "",
    "href": "topics/docker/03-vm-vs-container.en.html",
    "label": "03. Dimensional Strike: VM vs Container"
  },
  {
    "id": "",
    "href": "topics/docker/04-core-components.en.html",
    "label": "04. Illustrated Core Trio Architecture"
  },
  {
    "id": "",
    "href": "topics/docker/05-windows-setup.en.html",
    "label": "05. Windows Pitfall Avoidance Guide"
  },
  {
    "id": "",
    "href": "topics/docker/06-mac-linux-setup.en.html",
    "label": "06. Mac & Linux Setup Playbook"
  },
  {
    "id": "",
    "href": "topics/docker/07-registry-mirror.en.html",
    "label": "07. Registry Mirrors: Speed Up Pulls"
  },
  {
    "id": "",
    "href": "topics/docker/08-hello-world.en.html",
    "label": "08. Secrets Behind the First Magic Line"
  },
  {
    "id": "",
    "href": "topics/docker/09-run-detached.en.html",
    "label": "09. Running an Nginx Website in the Background"
  },
  {
    "id": "",
    "href": "topics/docker/10-lifecycle-cmds.en.html",
    "label": "10. Mastering Life and Death (State Machine)"
  },
  {
    "id": "",
    "href": "topics/docker/11-exec-into.en.html",
    "label": "11. Breaking In: Stepping Inside the Container"
  },
  {
    "id": "",
    "href": "topics/docker/12-logs-detective.en.html",
    "label": "12. Detective View: How to Inspect Logs"
  },
  {
    "id": "",
    "href": "topics/docker/13-resource-limits.en.html",
    "label": "13. Resource Shackles: Preventing OOM Crashes"
  },
  {
    "id": "",
    "href": "topics/docker/14-healthcheck.en.html",
    "label": "14. Health Checks: Container Self-Diagnosis"
  },
  {
    "id": "",
    "href": "topics/docker/15-why-dockerfile.en.html",
    "label": "15. Farewell to Manual Setup"
  },
  {
    "id": "",
    "href": "topics/docker/16-dockerfile-syntax.en.html",
    "label": "16. Dockerfile Syntax Comprehensive Guide"
  },
  {
    "id": "",
    "href": "topics/docker/17-dockerignore.en.html",
    "label": "17. .dockerignore Pitfall Avoidance Guide"
  },
  {
    "id": "",
    "href": "topics/docker/18-build-practice.en.html",
    "label": "Lesson 18: Hands-on: Packaging a Web App"
  },
  {
    "id": "",
    "href": "topics/docker/19-layer-caching.en.html",
    "label": "Lesson 19: Illustrated: Layer Caching Magic (Crucial!)"
  },
  {
    "id": "",
    "href": "topics/docker/20-frontend-deploy.en.html",
    "label": "Lesson 20: Graceful Vue / React Deployment"
  },
  {
    "id": "",
    "href": "topics/docker/21-multi-stage.en.html",
    "label": "Lesson 21: Ultimate Slimming: Multi-Stage Builds"
  },
  {
    "id": "",
    "href": "topics/docker/22-ephemeral-data.en.html",
    "label": "Lesson 22: Ephemeral Containers & Lost Data"
  },
  {
    "id": "",
    "href": "topics/docker/23-volumes.en.html",
    "label": "Lesson 23: Ultimate Lifesaver: Docker Volumes"
  },
  {
    "id": "",
    "href": "topics/docker/24-bind-mounts.en.html",
    "label": "Lesson 24: Dev Superpower: Bind Mounts"
  },
  {
    "id": "",
    "href": "topics/docker/25-volume-backup.en.html",
    "label": "Lesson 25: Vault Migration: Volume Backups"
  },
  {
    "id": "",
    "href": "topics/docker/26-network-types.en.html",
    "label": "Lesson 26: Network Deep Dive: Bridge & Host"
  },
  {
    "id": "",
    "href": "topics/docker/27-container-network.en.html",
    "label": "27. Container Matchmaking: Farewell to Hardcoded IPs, Call Me by My Name"
  },
  {
    "id": "",
    "href": "topics/docker/28-why-compose.en.html",
    "label": "28. Why Do We Need Compose? Farewell to the Thousand-Line Command Nightmare"
  },
  {
    "id": "",
    "href": "topics/docker/29-yaml-syntax.en.html",
    "label": "29. YAML Syntax Crash Course: The Art of Indentation"
  },
  {
    "id": "",
    "href": "topics/docker/30-compose-up-part1.en.html",
    "label": "30. Ultimate Battle (Part 1): The Web + Cache Compose Carnival"
  },
  {
    "id": "",
    "href": "topics/docker/31-compose-up-part2.en.html",
    "label": "31. Ultimate Battle (Part 2): Microservice Networks"
  },
  {
    "id": "",
    "href": "topics/docker/32-env-security.en.html",
    "label": "32. The Moat: Protecting Passwords with .env"
  },
  {
    "id": "",
    "href": "topics/docker/33-system-prune.en.html",
    "label": "33. Space Cleanup: Conquering \"No space left on device\""
  },
  {
    "id": "",
    "href": "topics/docker/34-production-root.en.html",
    "label": "34. Production Redline: Never Run as Root in Production"
  },
  {
    "id": "",
    "href": "topics/docker/35-cicd-concept.en.html",
    "label": "35. Finale: Automated CI/CD Pipelines"
  }
]
  }
];
