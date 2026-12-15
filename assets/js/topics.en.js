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
    desc: "Chinese tutorials on setup, sign-in and a first coding task.",
    links: [
      { label: "GitHub Repo", href: "https://github.com/stormzhang/ai-coding-guide" }
    ]
  },
  {
    href: "https://code.claude.com/docs", icon: "📖", tag: "Official · Primary Source", color: "#d9634a",
    title: "Claude Code Official Docs",
    desc: "Check setup, permissions and project settings against the official documentation.",
    links: [ { label: "Best Practices →", href: "https://code.claude.com/docs/en/best-practices" } ]
  },
  {
    href: "https://learn.chatgpt.com/docs/cli", icon: "📗", tag: "Official · Primary Source", color: "#0d9373",
    title: "Codex Official Docs",
    desc: "Authoritative reference for CLI / IDE / Cloud all forms; Config and Authentication chapters are the most frequently checked.",
    links: [ { label: "Best Practices →", href: "https://learn.chatgpt.com/guides/best-practices" } ]
  },
  {
    href: "https://codexguide.io/paths", icon: "🚀", tag: "Practical · Learning Paths", color: "#10b981",
    title: "CodexGuide Practical Guide",
    desc: "4 goal-oriented learning paths, selection prisms, 4-stage long task discipline, memory loop, browser E2E validation, and practical case studies.",
    links: [ { label: "Learning Paths →", href: "https://codexguide.io/paths" } ]
  },
  {
    href: "https://blakecrosley.com/guides/claude-code", icon: "🧭", tag: "English · Practical Guide", color: "#6366f1",
    title: "Blake Crosley Guides",
    desc: "One comprehensive article for Claude Code and another for Codex: the most thorough single-page explanation of Hooks / MCP / Skills, with ready-to-use examples.",
    links: [ { label: "Codex Guide →", href: "https://blakecrosley.com/guides/codex" } ]
  },
  {
    href: "https://github.com/hesreallyhim/awesome-claude-code", icon: "⭐", tag: "Resource Hub", color: "#64748b",
    title: "awesome-claude-code",
    desc: "The most complete curated community list: skills, hooks, subagents, workflows, and tools. You can find everything here."
  }
];

/* ------------------------------------------------------------
   Learning Paths: Course roadmaps for homepage rendering.
   ------------------------------------------------------------ */
const PATHS = [
  {
    "id": "start",
    "title": "First steps",
    "desc": "Turn rough notes into an action list you can check.",
    "steps": [
      {
        "href": "topics/ai-leverage-guide.en.html#map",
        "label": "Organize notes",
        "note": "Separate decisions from open items"
      },
      {
        "href": "topics/prompt-context-engineering.en.html#overview",
        "label": "Improve the request",
        "note": "Specify audience and format"
      },
      {
        "href": "topics/workshop.en.html#sources",
        "label": "Check a conflict",
        "note": "Compare two capacity claims"
      },
      {
        "href": "topics/workshop.en.html#email",
        "label": "Draft an email",
        "note": "Check facts and commitments"
      }
    ]
  },
  {
    "id": "report",
    "title": "Data and reports",
    "desc": "From a messy CSV to a three-slide briefing.",
    "steps": [
      {
        "href": "topics/workshop.en.html#clean",
        "label": "Clean the CSV",
        "note": "Check why 7 rows become 4"
      },
      {
        "href": "topics/workshop.en.html#metrics",
        "label": "Check the rate",
        "note": "Compare 56% with 65%"
      },
      {
        "href": "topics/workshop.en.html#charts",
        "label": "Choose a chart",
        "note": "Keep counts and rates separate"
      },
      {
        "href": "topics/workshop.en.html#slides",
        "label": "Build three slides",
        "note": "Back each claim with evidence"
      },
      {
        "href": "topics/workshop.en.html#review",
        "label": "Audit the draft",
        "note": "Verify the figures and scope"
      }
    ]
  },
  {
    "id": "research",
    "title": "Research and study",
    "desc": "Trace a claim, compare options and test what you learned.",
    "steps": [
      {
        "href": "topics/google-ai-ecosystem.en.html#ch2-2",
        "label": "Prepare sources",
        "note": "Record versions and origins"
      },
      {
        "href": "topics/google-ai-ecosystem.en.html#ch2-1",
        "label": "Verify citations",
        "note": "Check the supporting passage"
      },
      {
        "href": "topics/workshop.en.html#decision",
        "label": "Compare options",
        "note": "Check constraints before cost"
      },
      {
        "href": "topics/workshop.en.html#study",
        "label": "Practice recall",
        "note": "Explain a new example"
      }
    ]
  },
  {
    "id": "code",
    "title": "Build a web app",
    "desc": "Build and test a reading list, then fix a bug.",
    "steps": [
      {
        "href": "topics/codex-guide.en.html#setup",
        "label": "Set up",
        "note": "Check account and folder"
      },
      {
        "href": "topics/codex-guide.en.html#first-task",
        "label": "Create a list",
        "note": "Add, delete and refresh"
      },
      {
        "href": "topics/codex-guide.en.html#feature-workflow",
        "label": "Add filtering",
        "note": "Keep existing records"
      },
      {
        "href": "topics/codex-guide.en.html#bug-workflow",
        "label": "Fix a bug",
        "note": "Retest the original input"
      },
      {
        "href": "topics/ai-browser-computer-use.en.html#overview",
        "label": "Test in a browser",
        "note": "Try a real flow on this site"
      }
    ]
  },
  {
    "id": "design",
    "title": "Design and images",
    "desc": "Take a design from requirements to visual checks.",
    "steps": [
      {
        "href": "topics/ai-ui-design-collab.en.html#cases",
        "label": "Define the states",
        "note": "Find missing interactions"
      },
      {
        "href": "topics/gpt-image-guide.en.html#prompt-framework",
        "label": "Describe the image",
        "note": "Specify layout and text"
      },
      {
        "href": "topics/pencil-docs-zh.en.html#components",
        "label": "Reuse components",
        "note": "Check instances and originals"
      },
      {
        "href": "topics/codex-guide.en.html#design-workflow",
        "label": "Implement from Figma",
        "note": "Use a specific node"
      },
      {
        "href": "topics/ai-ui-design-collab.en.html#verify",
        "label": "Check the result",
        "note": "Compare sizes and states"
      }
    ]
  },
  {
    "id": "fix",
    "title": "Troubleshooting",
    "desc": "Trace an error to its source and repeat the original check.",
    "steps": [
      {
        "href": "topics/env-auth-clinic.en.html#overview",
        "label": "Match the symptom",
        "note": "Separate setup and sign-in"
      },
      {
        "href": "topics/env-auth-clinic.en.html#diagnose",
        "label": "Inspect the environment",
        "note": "Find the active client"
      },
      {
        "href": "topics/env-auth-clinic.en.html#cases",
        "label": "Follow a case",
        "note": "Review evidence"
      },
      {
        "href": "topics/env-auth-clinic.en.html#reset",
        "label": "Recover and retest",
        "note": "Change one factor"
      }
    ]
  },
  {
    "id": "ship",
    "title": "Ship a project",
    "desc": "Change an existing project and plan the release.",
    "steps": [
      {
        "href": "topics/claude-code-guide.en.html#existing-code-lab",
        "label": "Modify a project",
        "note": "Test new and existing behavior"
      },
      {
        "href": "topics/ai-browser-computer-use.en.html#production-sops",
        "label": "Automate checks",
        "note": "Rerun a user flow"
      },
      {
        "href": "topics/ops-basics.en.html#stage4",
        "label": "Plan deployment",
        "note": "Review rollback options"
      },
      {
        "href": "topics/codex-guide.en.html#dots",
        "label": "Delegate follow-up",
        "note": "Set scope and stop conditions"
      }
    ]
  }
];

const TOPICS = [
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
    desc: "Test search, navigation and form controls on desktop and mobile, then turn a reliable sequence into a repeatable check.",
    keywords: "Playwright browser UI desktop E2E QA 自动化 测试 浏览器 桌面",
    sections: [
  {
    "id": "overview",
    "label": "Learning to test a search flow",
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
    "label": "Exercise · Search and return"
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
    desc: "Covers all 16 pages of docs.pencil.dev, including official videos and images, with links to the original text in each section.",
    keywords: "pencil design pen files components variables shortcuts installation activation import export cli canvas",
    meta: ["16 pages", "Includes official videos", "Verified 2026-08-17"],
    sections: [
  {
    "id": "installation",
    "label": "Installation",
    "group": "Getting Started"
  },
  {
    "id": "authentication",
    "label": "Authentication"
  },
  {
    "id": "ai-integration",
    "label": "AI Integration"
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
    "label": "Components"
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
    "label": "pen.dev CLI"
  }
]
  },
  {
    href: "topics/pencil-claude-code-best-practices.en.html", icon: "⚡", tag: "Design & creation", color: "#0ea5e9",
    title: "Pencil × Claude Code",
    desc: "Aggregates 9+ sources: 4 core workflows, prompt templates, design system engineering, CI/CD, pitfalls, and real cases (with 16 screenshots).",
    keywords: "pencil claude workflow prompt design system pitfalls cases best practices",
    meta: ["9+ Sources", "16 Screenshots", "Verified 2026-08-17"],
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
    desc: "pen.dev / Figma / Stitch / Galileo / v0 + Claude Code / Codex + Android Jetpack Compose Material 3: Tool map, 3 MCP channels, Android 5-step end-to-end pipeline, Design Token engineering, Paparazzi / Roborazzi visual regression, bi-directional sync, anti-patterns, and prompt library.",
    keywords: "figma pencil.dev stitch galileo v0 claude code codex mcp design token variables compose material3 theme android visual regression paparazzi roborazzi screenshots collaboration design system",
    meta: ["3 Entry Points", "5-Step Android Pipeline", "Paparazzi/Roborazzi Dual Regression", "Verified 2026-08-17"],
    sections: [
  {
    "id": "intro",
    "label": "Panorama: Why This Suddenly Became \"Must-Do\" in 2026",
    "group": "Introduction"
  },
  {
    "id": "map",
    "label": "Design-Side Tool Map: Five Roles, Don't Choose Wrong",
    "group": "Tool Map"
  },
  {
    "id": "consume",
    "label": "consume"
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
    "label": "Real/Virtual Screenshot Regression: Safety Catch After AI UI Mods",
    "group": "Quality & Regression"
  },
  {
    "id": "sync",
    "label": "Bidirectional Sync: Make the Design System Truly \"Alive\""
  },
  {
    "id": "cases",
    "label": "Example: a product detail page",
    "group": "Practice"
  },
  {
    "id": "antipatterns",
    "label": "Anti-patterns and Pitfalls Checklist"
  },
  {
    "id": "prompts",
    "label": "Prompt Template Library (Copy-Pasteable)",
    "group": "Appendix"
  },
  {
    "id": "ios-web",
    "label": "Cross-Platform Rollout: iOS × Web (Copying the Android Pipeline)"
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
    desc: "Practice a safe code change, switch accounts and learn to verify a reusable workflow.",
    keywords: "claude code settings.json authentication permissions model skills hooks MCP",
    meta: ["2026-12-15", "settings.json", "Official sources"],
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
    "label": "Add a feature without expanding its scope"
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
    desc: "Set up a project, choose a model, try Persistent mode and delegate ongoing work to Your dot.",
    keywords: "codex config.toml model_provider requires_openai_auth base_url env_key responses profile permissions MCP",
    meta: ["2026-12-15", "config.toml", "Official sources"],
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
    "label": "Add a feature without expanding its scope"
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
    desc: "Comprehensive image generation guide for GPT subscribers: Complete evolution from DALL-E to GPT-4o native image and Image 2.5, Six-Element Prompt Framework, 15+ scenario templates, style vocabulary, image editing loop, text rendering guide, competitive comparison, and enterprise compliance.",
    keywords: "image generation dall-e gpt-4o prompt style text rendering image editing transparent background png ghibli pixel art logo design ui ecommerce product infographic social media stickers copyright safety midjourney stable diffusion comparison character consistency seed custom gpt image 2.0 2.5",
    meta: ["4 Generations Evolution", "Six-Element Framework", "15+ Scenario Templates", "100+ Sources Aggregated", "Verified 2026-09-09"],
    sections: [
  {
    "id": "evolution",
    "label": "Image models and interfaces",
    "group": "Cognition & Evolution"
  },
  {
    "id": "subscription",
    "label": "Check usage and cost"
  },
  {
    "id": "prompt-framework",
    "label": "Six-Element Prompt Framework",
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
    "label": "Typography & Text Rendering Strategy"
  },
  {
    "id": "image-editing",
    "label": "Image Editing & Iteration Workflows",
    "group": "Image Editing"
  },
  {
    "id": "consistency",
    "label": "Character and style consistency"
  },
  {
    "id": "scenarios",
    "label": "15+ Production Scenario Templates",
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
    title: "Environment & login help",
    desc: "Fix login errors, config conflicts, and machine-switching issues in one page: 30-second symptom triage, 5-layer diagnostic methodology + one-click health check script, dual-tool 5-category first-aid tables, 3 scenarios (shared PC, new PC, headless/CI), and 3-level universal reset solutions.",
    keywords: "login error environment variables switch computer multi-account shared subscription invalid api key 401 403 429 529 rate limit quota usage limit auth credentials reset fix troubleshoot diagnose keychain proxy ssh container ci token vs code windows node version case study credit balance wsl econnreset timeout",
    meta: ["Symptom Triage", "5-Layer Diagnostics", "3-Tier Reset", "Verified 2026-08-17"],
    sections: [
  {
    "id": "overview",
    "label": "Symptom Quick Check + Problem Map",
    "group": "Methodology"
  },
  {
    "id": "diagnose",
    "label": "5-Layer Diagnosis + 1-Click Health Check Script"
  },
  {
    "id": "claude-cred",
    "label": "Claude Code · Credential Mechanism & Priority",
    "group": "Claude Code"
  },
  {
    "id": "claude-config",
    "label": "Claude Code · settings.json Complete Guide: Minimal to Full Dictionary"
  },
  {
    "id": "claude-er",
    "label": "Claude Code · Symptom ER Guide"
  },
  {
    "id": "codex-cred",
    "label": "Codex · Credential Mechanism & Storage",
    "group": "Codex"
  },
  {
    "id": "codex-config",
    "label": "Codex · config.toml Complete Guide: Minimal to Full Dictionary"
  },
  {
    "id": "codex-er",
    "label": "Codex · Symptom ER Guide"
  },
  {
    "id": "shared",
    "label": "Playbook A · Shared Computer / Inheriting a Pre-configured Machine",
    "group": "Scenarios"
  },
  {
    "id": "machines",
    "label": "Playbook B · Switching Computers / Multi-Machine Roaming"
  },
  {
    "id": "headless",
    "label": "Playbook C · SSH / Containers / Headless / CI"
  },
  {
    "id": "cases",
    "label": "Case Studies: From Symptoms to Root Causes",
    "group": "Case Studies"
  },
  {
    "id": "reset",
    "label": "Recoverable diagnostics and resets",
    "group": "Ultimate Solutions"
  },
  {
    "id": "map",
    "label": "Dual Tool Concept Map + Resource Index"
  }
]
  },
  {
    href: "topics/android-crash-anr.en.html", icon: "⚡", tag: "Troubleshooting", color: "#65a30d",
    title: "Android Crash & ANR",
    desc: "From beginner to expert: Crash catalog, ANR anatomy, Native crash triage, full toolchain, GP/Firebase console, tricky issue detective techniques, and AI triage workflow with original crash-triage skill.",
    keywords: "android anr crash stability firebase play console native stack trace logs triage",
    meta: ["12 Progressive Chapters", "20+ Crash Catalog", "Original AI Skill", "Verified 2026-08-17"],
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
    desc: "Aggregated web research: Capability boundary table, 8 major scenario ROI matrix, 5 paradigms (coding, writing, research, data automation, life), 3 tool selections, 7 sourced core mindsets, replicable case studies, and a learning roadmap for everyday people.",
    keywords: "what can ai do efficiency scenarios writing documentation weekly report research learning data analysis automation life mindset prompt pitfalls beginner learn ai choose tools comparison gemini chatgpt claude codex deep research vibe coding",
    meta: ["8 Major Scenarios", "7 Core Mindsets", "7 Real Cases", "Verified 2026-08-17"],
    sections: [
  {
    "id": "map",
    "label": "Panorama Map: What AI is Good at and What it isn't",
    "group": "Cognition"
  },
  {
    "id": "matrix",
    "label": "Scenario × Benefit Matrix: Where Efficiency Gains Are Greatest"
  },
  {
    "id": "coding",
    "label": "Programming Scenario Best Paradigms (Claude Code / Codex)",
    "group": "Scenario Paradigms"
  },
  {
    "id": "writing",
    "label": "Writing & Documentation Scenario Paradigms"
  },
  {
    "id": "research",
    "label": "Research & Learning Scenario Paradigms"
  },
  {
    "id": "data-auto",
    "label": "Data & Automation Scenario Paradigms"
  },
  {
    "id": "life",
    "label": "Life & Self-Management Scenario Paradigms"
  },
  {
    "id": "tools",
    "label": "Choose for task and environment",
    "group": "Tool Selection"
  },
  {
    "id": "principles",
    "label": "7 Universal Mental Models (Cross-Scenario)",
    "group": "Inner Skills"
  },
  {
    "id": "cases",
    "label": "Real Cases: One Reproducible Template per Scenario"
  },
  {
    "id": "learning-path",
    "label": "Ordinary Person's Learning Path: From Zero to Proficient",
    "group": "Getting Started"
  },
  {
    "id": "resources",
    "label": "Resource Index (Sorted by Credibility)"
  }
]
  },
  {
    href: "topics/prompt-context-engineering.en.html", icon: "🎯", tag: "AI fundamentals", color: "#0891b2",
    title: "Prompt & context engineering",
    desc: "Foundational discipline: 7 basic techniques (each with ❌/✅ contrast), multimodal & RAG feed strategies, 3-model prompt nuances, dynamic model routing state of the art, prompt injection & security defense, token economics & caching cost optimization, 6 full rewrite cases, 12 verbatim templates, iteration & versioning, anti-patterns, and layer assignment in CC/Codex.",
    keywords: "prompt context engineering few-shot cot chain of thought xml role prefill json structured outputs system prompt claude.md agents.md compression subagents templates hallucination eval anti-patterns attention multimodal vision rag citations gpt gemini model differences token economics caching cost injection security owasp cases versioning a/b testing model routing litellm routellm cascade",
    meta: ["7 Techniques Contrast", "12 Verbatim Templates", "6 Full Cases", "Model Routing SOTA", "Verified 2026-08-17"],
    sections: [
  {
    "id": "overview",
    "label": "Overview: From Prompt Engineering to Context Engineering",
    "group": "Cognition"
  },
  {
    "id": "basics",
    "label": "Seven Basic Techniques (each with ❌/✅ contrast)",
    "group": "Techniques"
  },
  {
    "id": "structured",
    "label": "Structured Output & Format Control"
  },
  {
    "id": "multimodal",
    "label": "Multimodal Prompts: How to Feed Images/Docs/Screenshots"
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
    "label": "Token Economics and Cost Control: Organizing Context to Save Money"
  },
  {
    "id": "routing",
    "label": "Model routing: evaluate first"
  },
  {
    "id": "security",
    "label": "Prompt Injection and Security Defenses"
  },
  {
    "id": "cases",
    "label": "Case Studies: 6 Full Rewrite Processes",
    "group": "Practice"
  },
  {
    "id": "templates",
    "label": "Word-for-Word Template Library (12 Forms, Copy & Tweak to Use)"
  },
  {
    "id": "eval",
    "label": "Evaluation, Iteration and Versioning: Don't change prompts based on feelings"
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
    desc: "Not about a specific tech stack, but a universal methodology to expand your technical boundaries using AI: Gap diagnosis → AI speed learning → Scaffold startup → Validation loop → Deepen & precipitate. Includes cross-domain mapping techniques and two end-to-end cases (Full-stack cross-platform / Tech indie dev).",
    keywords: "full-stack transition expansion boundary mobile android ios web backend server indie developer solopreneur one-person company learning method methodology cross-domain mapping",
    meta: ["5-Step Methodology", "2 End-to-End Cases", "Cross-Domain Mapping", "Verified 2026-08-17"],
    sections: [
  {
    "id": "mindset",
    "label": "Cognitive Framework",
    "group": "Mindset & Methodology"
  },
  {
    "id": "engine",
    "label": "General Methodology: 5-Step Expansion Engine"
  },
  {
    "id": "mapping",
    "label": "Cross-Domain Mapping Technique"
  },
  {
    "id": "case-studies",
    "label": "End-to-End Deep Cases",
    "group": "End-to-End Cases"
  },
  {
    "id": "indie",
    "label": "Technical Solo Company / Indie Hacker",
    "group": "Deepening"
  },
  {
    "id": "learning-system",
    "label": "AI-Assisted Learning System"
  },
  {
    "id": "pitfalls",
    "label": "Pitfalls and Mental Models"
  },
  {
    "id": "resources",
    "label": "Resource Library",
    "group": "Resources"
  }
]
  },
  {
    href: "topics/toolchain-changelog.en.html", icon: "📅", tag: "Changelog", color: "#b45309",
    title: "AI tools changelog",
    desc: "Version updates for Claude Code and Codex, only including changes that affect usage habits: breaking changes indexed separately (check here first if issues occur after upgrading), behavior changes and new features categorized, monthly archives, with official sources and local check commands.",
    keywords: "update changes version changelog release notes upgrade breaking change new features deprecated migration opus 5 sonnet 5 gpt-5.6 subtask fork permission mode manual latest timing",
    meta: ["Breaking Changes Index", "Monthly Archive", "3-Level Categories", "Verified 2026-08-17"],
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
    desc: "For indie devs who only used Vercel / Netlify / Cloudflare Pages to cross the DevOps wall: 5-stage roadmap + 3 modules (Linux/Network/Deploy) of 24 lessons (Network module is 13-lesson detailed edition: VPN/Ports/Localhost/NAT/HTTP3/IPv6), plus 5 troubleshooting 30-sec tables. After this, you can independently manage a medium project's server.",
    keywords: "server operations deployment network linux vps ssh systemd nginx reverse proxy https tls ssl certbot let's encrypt dns firewall ufw security group github actions ci cd process hosting ports package manager apt dnf apk permissions sudo chmod chown docker container keys env environment variables troubleshooting 502 504 ssh connection failed disk full oom ssl expired pitfalls indie developer full-stack basics 101 foundation",
    meta: ["5-Stage Roadmap", "3 Modules 24 Lessons", "13-Lesson Network", "5 Troubleshooting Tables", "Verified 2026-08-17"],
    sections: [
  {
    "id": "intro",
    "label": "Why Learn This",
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
    "label": "R4 · Deployment Pipeline"
  },
  {
    "id": "stage5",
    "label": "R5 · Troubleshooting"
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
    "label": "5 Types of Failures 30-Second Remedy Table",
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
    desc: "Latest comprehensive guide: Google Antigravity (CLI/2.0/IDE/SDK/Customizations/Sandbox) deep deconstruction + NotebookLM knowledge research + AI Studio 2M context + 5-step super pipeline best practices.",
    keywords: "google antigravity agy notebooklm ai studio gemini canvas sketch agents agentic cli ide sdk slash commands subagent planning mode sandbox python sdk source grounding 2m context podcast generation pipeline",
    meta: ["4 Interaction Forms", "26 Chapters", "Antigravity Deconstruction", "5-Step Pipeline", "Verified 2026-08-17"],
    sections: [
  {
    "id": "intro",
    "label": "Choose tools by task"
  },
  {
    "id": "ch1-1",
    "label": "API access and model selection"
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
    "label": "NotebookLM: citations and verification"
  },
  {
    "id": "ch2-2",
    "label": "Prepare useful sources"
  },
  {
    "id": "ch2-3",
    "label": "Audio overviews and learning"
  },
  {
    "id": "ch3-1",
    "label": "Canvas and visual prototypes"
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
    "label": "From sources to working code"
  }
]
  },
  {
    href: "topics/antigravity-usage.en.html", icon: "🛸", tag: "Coding tools & models", color: "#8b5cf6",
    title: "Antigravity guide",
    desc: "Google Agentic programming infrastructure handbook: CLI subcommands, Agentic IDE interaction, .agents customizations, Subagents orchestration, MCP tool extensions, and sandbox defense in practice.",
    keywords: "antigravity agy ide cli sdk google gemini subagents mcp custom skill rule plugin sandbox bypass reactive wakeup",
    meta: ["4 Forms", "10 Core Chapters", "Subagent Isolation", "Verified 2026-08-17"],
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
    desc: "The most hardcore practical guide: Memphis Colossus 200k supercluster + Grok 3/4 reasoning matrix + Grok Build cloud sandbox IDE + Python/TS SDK structured outputs + Real-Time X Grounding + 10 industrial-grade Prompt templates.",
    keywords: "xai grok grok3 grok4 grokbuild build colossus x search grounding think deepsearch reasoning function calling prompt caching agent swarm memphis",
    meta: ["Memphis 200k Supercluster", "Grok Build Cloud Sandbox", "Real-Time X", "10 Prompt Templates", "Verified 2026-08-17"],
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
    desc: "From concept ice-breaking, the Three Musketeers, Dockerfile magic, data persistence to Compose microservices. Expanded to a 35-lesson in-depth illustrated column, holding your hand to eliminate errors.",
    keywords: "docker container image registry dockerfile compose deployment microservices environment basics zero-basis tutorial volume wsl2 network cgroups healthcheck multi-stage",
    meta: ["35 In-Depth Lessons", "Mermaid Diagrams", "Pitfall Rescue Room", "Verified 2026-08-17"],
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
