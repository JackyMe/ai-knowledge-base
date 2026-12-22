/* ============================================================
   AI ナレッジベース · トピック登録テーブル (Single Source of Truth)
   新規トピック追加の手順:
   1. トピック HTML を topics/ に配置 (../assets/css/site.css および
      ../assets/js/site.js を読み込むことで全サイト統一の操作性を自動取得)
   2. 以下の TOPICS 配列にオブジェクトを1つ追加
   3. 完了 —— トップページのカード、章リンク、サイト内検索が自動反映
   ============================================================ */

/* ------------------------------------------------------------
   厳選外部学習サイト:
   トップページの「厳選学習リソース」とサイト内検索で共有。
   featured: true の項目は目立つバナー形式で強調表示。
   ------------------------------------------------------------ */
const LEARN = [
  {"href": "https://learn.chatgpt.com/training/walkthroughs/create-slides-and-docs", "tag": "OpenAI", "title": "文書とスライド", "desc": "メモを文書と編集可能なスライドに整理します。"},
  {"href": "https://analysisfunction.civilservice.gov.uk/policy-store/charts-a-checklist/", "tag": "Government Analysis Function", "title": "グラフの点検", "desc": "単位、軸、色、代替テキストを確認します。"},
  {"href": "https://www.anthropic.com/research/demystifying-evals-for-ai-agents", "tag": "Anthropic", "title": "AI エージェントの評価", "desc": "代表的な課題を選び、実際の成果を検証します。"},

  {
    href: "https://coding.stormzhang.ai/", icon: "🎓", tag: "体系的チュートリアル", color: "#f59e0b", featured: true,
    title: "AI 開発ガイド (stormzhang)",
    desc: "インストールから最初の開発までを扱う中国語の入門。",
    links: [
      { label: "GitHub リポジトリ", href: "https://github.com/stormzhang/ai-coding-guide" }
    ]
  },
  {
    href: "https://code.claude.com/docs", icon: "📖", tag: "公式 · 第一情報源", color: "#d9634a",
    title: "Claude Code 公式ドキュメント",
    desc: "現行のコマンド、認証、設定を確認できます。",
    links: [ { label: "ベストプラクティス →", href: "https://code.claude.com/docs/en/best-practices" } ]
  },
  {
    href: "https://learn.chatgpt.com/docs/cli", icon: "📗", tag: "公式 · 第一情報源", color: "#0d9373",
    title: "Codex 公式ドキュメント",
    desc: "CLI、IDE、設定、ログインを利用環境別に調べます。",
    links: [ { label: "ベストプラクティス →", href: "https://learn.chatgpt.com/guides/best-practices" } ]
  },
  {
    href: "https://codexguide.io/paths", icon: "🚀", tag: "実践 · 学習パス", color: "#10b981",
    title: "CodexGuide 実践ガイド",
    desc: "プロジェクトの進め方と検証方法を比べられます。",
    links: [ { label: "学習パス →", href: "https://codexguide.io/paths" } ]
  },
  {
    href: "https://blakecrosley.com/guides/claude-code", icon: "🧭", tag: "英語 · 実践ガイド", color: "#6366f1",
    title: "Blake Crosley ガイド",
    desc: "プロジェクトの規約と MCP、拡張機能の使い分けを解説。",
    links: [ { label: "Codex ガイド →", href: "https://blakecrosley.com/guides/codex" } ]
  },
  {
    href: "https://github.com/hesreallyhim/awesome-claude-code", icon: "⭐", tag: "リソースハブ", color: "#64748b",
    title: "awesome-claude-code",
    desc: "有志のツールを探せます。導入前に権限と更新状況を確認しましょう。"
  }
];

/* ------------------------------------------------------------
   学習ロードマップ: トピックをカリキュラム形式で構成、トップページに描画。
   step に ext: true を指定すると外部リンクとして扱われます。
   ------------------------------------------------------------ */
const PATHS = [
  {
    "id": "start",
    "title": "AI 入門",
    "desc": "会議のメモ 5 件から読書会の案内を作ります。",
    "steps": [
      {
        "href": "topics/ai-leverage-guide.ja.html#map",
        "label": "記録の整理",
        "note": "日程変更を確認"
      },
      {
        "href": "topics/prompt-context-engineering.ja.html#overview",
        "label": "指示の改善",
        "note": "二つの回答を比較"
      },
      {
        "href": "topics/ai-leverage-guide.ja.html#writing",
        "label": "案内作成",
        "note": "参加者向けに編集"
      },
      {
        "href": "topics/ai-leverage-guide.ja.html#principles",
        "label": "誤りの修正",
        "note": "203 号室の根拠を確認"
      },
      {
        "href": "topics/ai-leverage-guide.ja.html#cases",
        "label": "案内の更新",
        "note": "305 号室と残席を確認"
      }
    ]
  },
  {
    "id": "report",
    "title": "集計と報告",
    "desc": "54 件の登録を整理し、検証できる 3 枚の報告資料にします。",
    "steps": [
      {
        "href": "topics/workshop.ja.html#clean",
        "label": "表の整理",
        "note": "54 件から 50 件へ"
      },
      {
        "href": "topics/workshop.ja.html#metrics",
        "label": "参加率",
        "note": "56% と 65% を比較"
      },
      {
        "href": "topics/workshop.ja.html#feedback",
        "label": "意見の分類",
        "note": "4 件に 5 回の言及"
      },
      {
        "href": "topics/workshop.ja.html#charts",
        "label": "グラフ",
        "note": "人数と割合を区別"
      },
      {
        "href": "topics/workshop.ja.html#slides",
        "label": "スライド",
        "note": "結論と根拠と行動"
      },
      {
        "href": "topics/workshop.ja.html#review",
        "label": "最終確認",
        "note": "3 項目を調べて保存"
      }
    ]
  },
  {
    "id": "research",
    "title": "資料の確認",
    "desc": "3 つの記録を照合し、出典付きの作業ボードを作ります。",
    "steps": [
      {
        "href": "topics/google-ai-ecosystem.ja.html#intro",
        "label": "記録を読む",
        "note": "草案・変更・提案"
      },
      {
        "href": "topics/google-ai-ecosystem.ja.html#ch2-2",
        "label": "資料を整理",
        "note": "日付と状態を残す"
      },
      {
        "href": "topics/google-ai-ecosystem.ja.html#ch2-1",
        "label": "引用を確認",
        "note": "変更の根拠を探す"
      },
      {
        "href": "topics/google-ai-ecosystem.ja.html#ch5-1",
        "label": "ボードを試す",
        "note": "決議で 1 件だけ更新"
      }
    ]
  },
  {
    "id": "code",
    "title": "ウェブ制作",
    "desc": "更新しても残り、同名の本を区別できる読書リストを作ります。",
    "steps": [
      {
        "href": "topics/codex-guide.ja.html#setup",
        "label": "準備",
        "note": "作業場所の確認"
      },
      {
        "href": "topics/codex-guide.ja.html#first-task",
        "label": "初版を作る",
        "note": "本を保存"
      },
      {
        "href": "topics/codex-guide.ja.html#feature-workflow",
        "label": "絞り込み",
        "note": "未読のみ表示"
      },
      {
        "href": "topics/codex-guide.ja.html#bug-workflow",
        "label": "不具合の再現",
        "note": "ID を追う"
      },
      {
        "href": "topics/codex-guide.ja.html#tool-stack",
        "label": "検証",
        "note": "削除・再読込・画面幅"
      }
    ]
  },
  {
    "id": "design",
    "title": "デザイン",
    "desc": "旅行用カップの商品ページを作り、実際の操作を検証します。",
    "steps": [
      {
        "href": "topics/ai-ui-design-collab.ja.html#cases",
        "label": "操作",
        "note": "カートに入れる"
      },
      {
        "href": "topics/gpt-image-guide.ja.html#scenarios",
        "label": "商品画像",
        "note": "文字を分ける"
      },
      {
        "href": "topics/pencil-docs-zh.ja.html#components",
        "label": "ボタン",
        "note": "インスタンスを確認"
      },
      {
        "href": "topics/ai-ui-design-collab.ja.html#ios-web",
        "label": "実装",
        "note": "イベントを追う"
      },
      {
        "href": "topics/ai-ui-design-collab.ja.html#verify",
        "label": "検証",
        "note": "連打・再試行・在庫切れ"
      }
    ]
  },
  {
    "id": "fix",
    "title": "トラブル解決",
    "desc": "最初の違いを見つけ、元に戻せる修正を試します。",
    "steps": [
      {
        "href": "topics/env-auth-clinic.ja.html#overview",
        "label": "現象",
        "note": "最初のエラーを記録"
      },
      {
        "href": "topics/env-auth-clinic.ja.html#diagnose",
        "label": "環境",
        "note": "パスとバージョン"
      },
      {
        "href": "topics/env-auth-clinic.ja.html#cases",
        "label": "仮説",
        "note": "反例を探す"
      },
      {
        "href": "topics/env-auth-clinic.ja.html#reset",
        "label": "復元",
        "note": "一つだけ戻して再試験"
      }
    ]
  },
  {
    "id": "ship",
    "title": "公開と復元",
    "desc": "イベント案内を手元で公開し、旧版に戻します。",
    "steps": [
      {
        "href": "topics/ops-basics.ja.html#intro",
        "label": "原稿",
        "note": "時刻を 15:30 に変更"
      },
      {
        "href": "topics/ai-browser-computer-use.ja.html#production-sops",
        "label": "確認",
        "note": "版と入場案内"
      },
      {
        "href": "topics/ops-basics.ja.html#stage4",
        "label": "公開",
        "note": "旧版へ戻す"
      },
      {
        "href": "topics/ops-basics.ja.html#stage5",
        "label": "調査",
        "note": "原稿と表示の違い"
      }
    ]
  },
  {
    "id": "practice",
    "title": "実践ノート",
    "desc": "模擬カートで AI の成果を検証する六つの方法を試します。",
    "steps": [
      {
        "href": "topics/field-guide.ja.html#roles",
        "label": "分担",
        "note": "人が決めること"
      },
      {
        "href": "topics/field-guide.ja.html#spec",
        "label": "仕様",
        "note": "境界を決める"
      },
      {
        "href": "topics/field-guide.ja.html#reproduce",
        "label": "再現",
        "note": "誤った例と比較"
      },
      {
        "href": "topics/field-guide.ja.html#grade",
        "label": "採点",
        "note": "誤判定を探す"
      },
      {
        "href": "topics/field-guide.ja.html#handoff",
        "label": "引き継ぎ",
        "note": "再試験する"
      },
      {
        "href": "topics/field-guide.ja.html#reuse",
        "label": "応用",
        "note": "読書リストに移す"
      }
    ]
  }
];

const TOPICS = [
  /* shortcuts:start */
  {
    "href": "topics/shortcuts.ja.html",
    "title": "AI コーディング早見表",
    "desc": "Codex、Claude Code、Antigravity など8種類の開発ツールのコマンド、キー操作、便利な機能を目的別に検索。取り消しや再開の違いを比べ、同名の本を使って練習できます。",
    "tag": "コーディングツールとモデル",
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
    "href": "topics/field-guide.ja.html",
    "title": "AI 活用の実践ノート",
    "desc": "模擬カートで指示、失敗の再現、採点、引き継ぎまで練習します。",
    "tag": "AI の基礎と活用",
    "keywords": "Addy Osmani Simon Willison Hamel Husain Antaripa Saha Meituan Ethan Mollick TDD",
    "sections": [
      {
        "id": "roles",
        "label": "人と AI の役割を決める"
      },
      {
        "id": "spec",
        "label": "変更範囲を先に決める",
        "quick": true
      },
      {
        "id": "reproduce",
        "label": "再現した失敗をテストに残す"
      },
      {
        "id": "grade",
        "label": "途中と最後の結果を採点する",
        "quick": true
      },
      {
        "id": "handoff",
        "label": "別の会話に引き継ぐ",
        "quick": true
      },
      {
        "id": "reuse",
        "label": "一つの見本から展開する"
      }
    ]
  },
  /* field-guide:end */
  /* workshop:start */
  {
    "href": "topics/workshop.ja.html",
    "title": "仕事と学習の AI 実習",
    "desc": "架空のイベント資料を使って、表計算、調査、メール、報告資料の作り方を練習します。",
    "tag": "仕事と学習",
    "keywords": "Excel CSV データ分析 グラフ 発表 資料",
    "sections": [
      {
        "id": "brief",
        "label": "曖昧な依頼を、成果物が明確な仕事に変える",
        "group": "目的と根拠"
      },
      {
        "id": "sources",
        "label": "複数の資料を照合し、食い違う数字を整理する"
      },
      {
        "id": "clean",
        "label": "ExcelやCSVの重複と欠損を整理する",
        "group": "データの整理と分析",
        "quick": true,
        "quickLabel": "表の整理"
      },
      {
        "id": "metrics",
        "label": "来場率を求め、平均の落とし穴を見抜く"
      },
      {
        "id": "feedback",
        "label": "感想を分類し、少数意見も拾う"
      },
      {
        "id": "charts",
        "label": "伝えたい数字に合うグラフと見出しを選ぶ"
      },
      {
        "id": "decision",
        "label": "見積もりを比較し、判断材料を1ページにまとめる",
        "group": "判断と伝達"
      },
      {
        "id": "email",
        "label": "社内の検討内容から取引先へのメールを作る",
        "quick": true,
        "quickLabel": "メール"
      },
      {
        "id": "slides",
        "label": "3枚のスライドで提案する。まず結論を見出しに",
        "quick": true,
        "quickLabel": "スライド"
      },
      {
        "id": "study",
        "label": "AIをコーチにして理解を確かめる",
        "group": "復習と検証"
      },
      {
        "id": "review",
        "label": "報告書を検証し、次回も使えるチェック項目を残す"
      }
    ]
  },
  /* workshop:end */
  {
    href: "topics/ai-browser-computer-use.ja.html", icon: "🌐", tag: "自動化とエージェント", color: "#2563eb",
    title: "AI コンピュータ・ブラウザ操作ガイド",
    desc: "検索、画面の移動、ボタン操作を通じてブラウザーの問題を再現し、同じ結果を繰り返し確認できるテストにまとめます。",
    keywords: "ブラウザ 自動化 computer use playwright cdp stagehand browser-use agentql crawl4ai mcp 認証 cookie 2fa dom sandbox 検証",
    sections: [
  {
    "id": "overview",
    "label": "Skydive で練習用ページを操作する"
  },
  {
    "id": "architecture-duel",
    "label": "DOM/プロトコル流と視覚流"
  },
  {
    "id": "best-companions",
    "label": "ツールチェーンの選び方"
  },
  {
    "id": "stagehand-deep",
    "label": "Stagehand：決定的コードとモデル補助"
  },
  {
    "id": "browser-use-deep",
    "label": "browser-use：自律エージェント"
  },
  {
    "id": "agentql-crawl4ai",
    "label": "AgentQL と Crawl4AI"
  },
  {
    "id": "codex-tutorial",
    "label": "Codex：ブラウザ検証をタスクにする"
  },
  {
    "id": "claude-mcp-tutorial",
    "label": "Claude Code と Playwright MCP"
  },
  {
    "id": "tips-and-hacks",
    "label": "高頻度の工程パターン"
  },
  {
    "id": "auth-persistence",
    "label": "Cookie / 2FA 状態の扱い"
  },
  {
    "id": "context-distillation",
    "label": "DOM 要約とコンテキスト管理"
  },
  {
    "id": "anti-bot-shadowdom",
    "label": "Shadow DOM とサイト保護"
  },
  {
    "id": "execution-modes",
    "label": "四つの実行形態"
  },
  {
    "id": "use-case-matrix",
    "label": "用途別マトリクス"
  },
  {
    "id": "strategic-playbooks",
    "label": "高度なプレイブック"
  },
  {
    "id": "production-sops",
    "label": "ブラウザで公開前に検証する"
  },
  {
    "id": "safety-sandboxing",
    "label": "Docker / Xvfb サンドボックス"
  },
  {
    "id": "faq-resources",
    "label": "FAQ と資料"
  }
]
  },
  {
    href: "topics/pencil-docs-zh.ja.html", icon: "📘", tag: "デザインと制作", color: "#5b5bf6",
    title: "Pencil ドキュメント",
    desc: "pen.dev の導入と MCP 接続を確認します。.pen ファイル、変数、コンポーネント、書き出し、エラーの対処法を調べられます。",
    keywords: "pencil デザイン pen ファイル コンポーネント 変数 ショートカット インストール アクティベーション インポート エクスポート cli キャンバス",
    sections: [
  {
    "id": "installation",
    "label": "インストール",
    "group": "クイックスタート"
  },
  {
    "id": "authentication",
    "label": "pen.dev と AI 提供元のアカウント確認"
  },
  {
    "id": "ai-integration",
    "label": "Claude Code や Codex を MCP で接続"
  },
  {
    "id": "pen-files",
    "label": ".pen ファイル",
    "group": "コアコンセプト"
  },
  {
    "id": "design-as-code",
    "label": "Design as Code（設計即コード）"
  },
  {
    "id": "interface",
    "label": "pen.dev インターフェース"
  },
  {
    "id": "variables",
    "label": "変数 (Variables / Design Tokens)"
  },
  {
    "id": "components",
    "label": "2 つのボタンで部品を共有する"
  },
  {
    "id": "slots",
    "label": "スロット (Slots)"
  },
  {
    "id": "code-on-canvas",
    "label": "キャンバス上のコード (Code on Canvas / Script Nodes)"
  },
  {
    "id": "design-libraries",
    "label": "デザインライブラリ (Design Libraries)"
  },
  {
    "id": "import-export",
    "label": "pen.dev インポート/エクスポート"
  },
  {
    "id": "shortcuts",
    "label": "主要ショートカット一覧"
  },
  {
    "id": "design-to-code",
    "label": "デザイン ↔ コード同期",
    "group": "デザイン & コード"
  },
  {
    "id": "troubleshooting",
    "label": "トラブルシューティング",
    "group": "トラブルシューティング"
  },
  {
    "id": "pen-format",
    "label": ".pen ファイルフォーマット仕様",
    "group": "開発者向け仕様"
  },
  {
    "id": "pencil-cli",
    "label": "pen.dev CLI で PNG と PDF を書き出す"
  },
  {
    "id": "ja-completeness",
    "label": "学習成果と検証チェックリスト"
  }
]
  },
  {
    href: "topics/pencil-claude-code-best-practices.ja.html", icon: "⚡", tag: "デザインと制作", color: "#0ea5e9",
    title: "Pencil × Claude Code 実践",
    desc: ".pen キャンバスの選択範囲を Claude Code に伝え、コンポーネントと変数を再利用しながら実装をデザインと照合します。",
    keywords: "pencil claude ワークフロー プロンプト prompt デザインシステム 落とし穴 実例 ベストプラクティス",
    sections: [
  {
    "id": "intro",
    "label": "なぜ pen.dev + Claude Code なのか",
    "group": "はじめに"
  },
  {
    "id": "setup",
    "label": "環境構築の標準フロー",
    "group": "クイックスタート"
  },
  {
    "id": "workflows",
    "label": "4大コアワークフロー"
  },
  {
    "id": "prompts",
    "label": "実践プロンプト集",
    "group": "実践"
  },
  {
    "id": "design-system",
    "label": "デザインシステムエンジニアリング"
  },
  {
    "id": "prompt-patterns",
    "label": "高効率プロンプトパターン"
  },
  {
    "id": "advanced",
    "label": "高度な活用法",
    "group": "応用"
  },
  {
    "id": "pitfalls",
    "label": "落とし穴チェックリスト"
  },
  {
    "id": "cases",
    "label": "実践ケーススタディ"
  },
  {
    "id": "resources",
    "label": "リソース & 出典索引",
    "group": "付録"
  },
  {
    "id": "ja-completeness",
    "label": "学習成果と検証チェックリスト"
  }
]
  },
  {
    href: "topics/ai-ui-design-collab.ja.html", icon: "🎨", tag: "デザインと制作", color: "#7c3aed",
    title: "AI と UI デザイン",
    desc: "デザイン変数を既存のコンポーネントに対応付け、カートに追加するときの遅延や失敗、狭い画面での表示を確認します。",
    keywords: "figma pencil.dev stitch galileo v0 claude code codex mcp デザイン token variables compose material3 テーマ android 視覚回帰 paparazzi roborazzi スクリーンショット 協調 デザインシステム",
    sections: [
  {
    "id": "intro",
    "label": "画像だけでは分からない操作を確認する",
    "group": "導入"
  },
  {
    "id": "map",
    "label": "手元の資料からツールを選ぶ",
    "group": "ツールマップ"
  },
  {
    "id": "consume",
    "label": "MCP で選択範囲と変数を確認する"
  },
  {
    "id": "pipeline",
    "label": "Android エンドツーエンド：5ステップ・パイプライン",
    "group": "Android エンドツーエンド"
  },
  {
    "id": "tokens",
    "label": "Figma → Material 3 トークン：標準的な連携ブリッジ"
  },
  {
    "id": "compose",
    "label": "Compose コード生成と書き戻し：AI が UI を修正する際の鉄則"
  },
  {
    "id": "verify",
    "label": "カートの 5 つの状態を検証する",
    "group": "品質とリグレッション"
  },
  {
    "id": "sync",
    "label": "デザインの変更をコードまで追う"
  },
  {
    "id": "cases",
    "label": "タンブラーをカートに入れてみる",
    "group": "実践事例"
  },
  {
    "id": "antipatterns",
    "label": "画面でよく起こる 10 の失敗と対処法"
  },
  {
    "id": "prompts",
    "label": "デザインを引き継ぐ 6 つの依頼文",
    "group": "付録"
  },
  {
    "id": "ios-web",
    "label": "ウェブ、iOS、Android でボタンの動きを追う"
  },
  {
    "id": "resources",
    "label": "リソースと情報源インデックス"
  }
]
  },
  {
    href: "topics/claude-code-guide.ja.html", icon: "⛏️", tag: "コーディングツールとモデル", color: "#d9634a",
    title: "Claude Code 利用ガイド",
    desc: "読書リストの作成と既存コードの修正を通じて、Claude Code の設定、認証、プロジェクトの指示、モデル切り替え、テストを学びます。",
    keywords: "claude code settings.json authentication permissions model skills hooks MCP",
    meta: ["2026-12-21", "settings.json", "日本語要点版"],
    sections: [
  {
    "id": "learning-paths",
    "label": "目的別の学習ルート",
    "group": "導入と基本操作"
  },
  {
    "id": "mental-model",
    "label": "コンテキストと実行場所"
  },
  {
    "id": "setup",
    "label": "導入と確認"
  },
  {
    "id": "first-task",
    "label": "最初の実習・読書リストを作る"
  },
  {
    "id": "whats-new",
    "label": "最新情報とローカル版"
  },
  {
    "id": "commands",
    "label": "コマンド一覧",
    "quick": true,
    "quickLabel": "Claude Code 利用ガイド · コマンド一覧"
  },
  {
    "id": "shortcuts",
    "label": "入力とショートカット"
  },
  {
    "id": "golden-rules",
    "label": "五つの原則"
  },
  {
    "id": "official-practice",
    "label": "公式の実践法・検証できる依頼を書く",
    "group": "依頼とプロジェクト設定"
  },
  {
    "id": "community-practice",
    "label": "実務の工夫・同じ手戻りを減らす"
  },
  {
    "id": "context",
    "label": "コンテキストと記憶"
  },
  {
    "id": "scratchpad-workflow",
    "label": "途中で止めたタスクを再開する"
  },
  {
    "id": "project-rules",
    "label": "CLAUDE.md に書くプロジェクトの約束"
  },
  {
    "id": "claude-memory",
    "label": "CLAUDE.md・rules・自動メモリ"
  },
  {
    "id": "config-auth",
    "label": "設定と認証"
  },
  {
    "id": "config-examples",
    "label": "最初の設定例・既定のモード"
  },
  {
    "id": "settings-lab",
    "label": "一回だけ設定を変えて検証する"
  },
  {
    "id": "account-switch",
    "label": "個人用と仕事用を切り替える"
  },
  {
    "id": "permissions",
    "label": "権限と隔離"
  },
  {
    "id": "third-party-models",
    "label": "DeepSeek・Kimi・OpenRouter の接続"
  },
  {
    "id": "config-debug",
    "label": "設定が反映されないとき"
  },
  {
    "id": "troubleshooting",
    "label": "エラー別の切り分け"
  },
  {
    "id": "pitfalls",
    "label": "よくある誤解"
  },
  {
    "id": "hidden-config",
    "label": "診断"
  },
  {
    "id": "model-cost",
    "label": "モデルと推論の強度を選ぶ",
    "group": "開発の実践"
  },
  {
    "id": "subscription-quotas",
    "label": "利用量と費用"
  },
  {
    "id": "safe-change-workflow",
    "label": "既存のプロジェクトを安全に変更する"
  },
  {
    "id": "bug-workflow",
    "label": "不具合を再現して修正する"
  },
  {
    "id": "feature-workflow",
    "label": "読書リストに未読フィルターを追加する"
  },
  {
    "id": "existing-code-lab",
    "label": "実習・既存の集計関数に割引を追加する"
  },
  {
    "id": "design-workflow",
    "label": "Figma から実装と比較へ"
  },
  {
    "id": "pencil-workflow",
    "label": "pen.dev の画面とコードを照合する"
  },
  {
    "id": "vision-artifacts-guide",
    "label": "画像、Artifacts、PC 操作"
  },
  {
    "id": "tool-stack",
    "label": "Git・ブラウザー・資料を組み合わせる"
  },
  {
    "id": "ecosystem",
    "label": "他ツールとの連携"
  },
  {
    "id": "playbook",
    "label": "八つの実務場面"
  },
  {
    "id": "templates",
    "label": "依頼テンプレート"
  },
  {
    "id": "extensions",
    "label": "目的に応じた拡張",
    "group": "拡張とチーム運用"
  },
  {
    "id": "skills-hooks",
    "label": "拡張の設定関係"
  },
  {
    "id": "skill-engineering",
    "label": "反復するレビューを Skill にする"
  },
  {
    "id": "automation",
    "label": "非対話モードで確認を自動化する"
  },
  {
    "id": "team-quality",
    "label": "チームで成果と品質を測る"
  },
  {
    "id": "claude-recovery",
    "label": "計画・会話の再開・変更の取り消し"
  },
  {
    "id": "resources",
    "label": "資料と確認範囲"
  }
]
  },
  {
    href: "topics/codex-guide.ja.html", icon: "🟢", tag: "コーディングツールとモデル", color: "#0d9373",
    title: "Codex 利用ガイド",
    desc: "読書リストを作りながら、Codex の設定、アカウント切り替え、モデル接続を確認します。Skydive、音声対話、Persistent、Your dot の使い分けも解説します。",
    keywords: "codex config.toml model_provider requires_openai_auth base_url env_key responses profile permissions MCP",
    meta: ["2026-12-21", "config.toml", "日本語要点版"],
    sections: [
  {
    "id": "learning-paths",
    "label": "四つの学習ルート",
    "group": "使い始める"
  },
  {
    "id": "overview",
    "label": "実行場所とモデルの選択"
  },
  {
    "id": "setup",
    "label": "インストールとログイン"
  },
  {
    "id": "first-task",
    "label": "最初の実習・読書リストを作る"
  },
  {"id": "skydive", "label": "Skydive と Codex の音声操作", "quick": true, "quickLabel": "Skydive"},
  {
    "id": "whats-new",
    "label": "今回の重要な更新"
  },
  {
    "id": "commands",
    "label": "CLI と会話コマンド",
    "quick": true,
    "quickLabel": "CLI と会話コマンド"
  },
  {
    "id": "official-practice",
    "label": "公式の実践法・検証できる依頼を書く",
    "group": "依頼と作業の進め方"
  },
  {
    "id": "community-practice",
    "label": "実務の工夫・同じ手戻りを減らす"
  },
  {
    "id": "methodology",
    "label": "最小の実装と検証"
  },
  {
    "id": "best-practices",
    "label": "タスクと受入条件"
  },
  {
    "id": "context",
    "label": "長い会話を引き継ぐ"
  },
  {
    "id": "memory-system",
    "label": "指示、記憶、履歴"
  },
  {
    "id": "project-rules",
    "label": "AGENTS.md に書くプロジェクトの約束"
  },
  {
    "id": "sandbox",
    "label": "サンドボックスと承認"
  },
  {
    "id": "permissions",
    "label": "読み取りから始める権限設定"
  },
  {
    "id": "long-tasks",
    "label": "長期タスクと分担"
  },
  {
    "id": "automation",
    "label": "Persistent と自動化の使いどころ"
  },
  {
    "id": "dots",
    "label": "Your dot で更新を追跡する",
    "quick": true,
    "quickLabel": "Your dot の使い方"
  },
  {
    "id": "remote-work",
    "label": "ローカル・別作業ツリー・クラウドの確認"
  },
  {
    "id": "config-auth",
    "label": "設定 1 · ファイル・優先順位・構文",
    "group": "設定と認証"
  },
  {
    "id": "config-provider",
    "label": "設定 2 · プロバイダーと接続先",
    "quick": true,
    "quickLabel": "設定 2 · プロバイダーと接続先"
  },
  {
    "id": "config-login",
    "label": "設定 3 · ログインと認証情報"
  },
  {
    "id": "account-switch",
    "label": "アカウントと組織の切り替え"
  },
  {
    "id": "config-examples",
    "label": "設定 4 · 7 つの設定例"
  },
  {
    "id": "config-behavior",
    "label": "設定 5 · モデル・権限・ツール"
  },
  {
    "id": "profiles",
    "label": "用途に応じて profile を使い分ける"
  },
  {
    "id": "third-party-models",
    "label": "DeepSeek・Kimi・OpenRouter を切り替える"
  },
  {
    "id": "config-reference",
    "label": "設定 6 · 全項目リファレンス",
    "quick": true,
    "quickLabel": "設定 6 · 全項目リファレンス"
  },
  {
    "id": "config-debug",
    "label": "設定 7 · 問題解決と出典"
  },
  {
    "id": "troubleshooting",
    "label": "エラー別の切り分け"
  },
  {
    "id": "hidden-config",
    "label": "環境確認と注意点"
  },
  {
    "id": "model-cost",
    "label": "Sol と Astra の選び方",
    "group": "開発の実践と資料"
  },
  {
    "id": "subscription-quotas",
    "label": "利用枠、API、コンテキスト"
  },
  {
    "id": "bug-workflow",
    "label": "不具合を再現して修正する"
  },
  {
    "id": "feature-workflow",
    "label": "読書リストに未読フィルターを追加する"
  },
  {
    "id": "design-workflow",
    "label": "Figma から実装と比較へ"
  },
  {
    "id": "pencil-workflow",
    "label": "pen.dev の画面とコードを照合する"
  },
  {
    "id": "image-guide",
    "label": "画像タスクの範囲"
  },
  {
    "id": "tool-stack",
    "label": "Git・ブラウザー・資料を組み合わせる"
  },
  {
    "id": "skills-mcp",
    "label": "Skills、MCP、プラグイン、Hooks"
  },
  {
    "id": "extensions",
    "label": "どの拡張を使うかを決める"
  },
  {
    "id": "playbook",
    "label": "エンジニアリングの流れ"
  },
  {
    "id": "resources",
    "label": "公式資料と確認範囲"
  }
]
  },
  {
    href: "topics/gpt-image-guide.ja.html", icon: "🎨", tag: "デザインと制作", color: "#7c3aed",
    title: "GPT 画像生成ガイド",
    desc: "ポスターや商品画像のプロンプトを作り、文字の配置、構図、スタイルの統一を確認して、部分ごとに修正します。",
    keywords: "画像生成 image generation dall-e gpt-4o プロンプト prompt スタイル style 文字レンダリング 画像編集 透明背景 png ジブリ ピクセルアート ロゴ ui ec インフォグラフィック 著作権 安全性 midjourney stable diffusion キャラクター一貫性 seed custom gpt image 2.0 2.5",
    sections: [
  {
    "id": "evolution",
    "label": "GPT-Image-2.6 の Flare と Sunburst を比べる",
    "group": "基礎と進化"
  },
  {
    "id": "subscription",
    "label": "使用量と費用の確認"
  },
  {
    "id": "prompt-framework",
    "label": "被写体と構図を伝える",
    "group": "プロンプト工学"
  },
  {
    "id": "prompt-advanced",
    "label": "上級プロンプト技法"
  },
  {
    "id": "style-control",
    "label": "スタイル制御とビジュアル語彙集",
    "quick": true,
    "quickLabel": "スタイル語彙集",
    "group": "スタイルと制御"
  },
  {
    "id": "text-rendering",
    "label": "文字と価格を正確に表示する"
  },
  {
    "id": "image-editing",
    "label": "背景だけを変えてみる",
    "group": "画像編集"
  },
  {
    "id": "consistency",
    "label": "人物とスタイルの一貫性"
  },
  {
    "id": "scenarios",
    "label": "商品画像の実習と 16 の依頼文",
    "quick": true,
    "quickLabel": "シーン別テンプレート",
    "group": "実践シナリオ"
  },
  {
    "id": "expert-tricks",
    "label": "制御しやすくする方法"
  },
  {
    "id": "comparison",
    "label": "同じ課題でツールを比較",
    "group": "比較とコンプライアンス"
  },
  {
    "id": "safety-copyright",
    "label": "納品前の確認"
  },
  {
    "id": "resources",
    "label": "リソース索引と推奨文献"
  }
]
  },
  {
    href: "topics/env-auth-clinic.ja.html", icon: "🚑", tag: "トラブル解決", color: "#e11d48",
    title: "環境とログインのトラブル解決",
    desc: "Claude Code と Codex の認証エラーや請求先の違い、設定の競合を切り分けます。変更を一つだけ戻し、元の操作で復旧を確認します。",
    keywords: "ログインエラー 環境変数 端末切り替え 複数アカウント 共有サブスクリプション 無効なAPIキー 401 403 429 529 レート制限 クォータ 認証 認証情報 リセット 修復 トラブルシューティング 診断 keychain プロキシ ssh コンテナ ci token vs code windows node バージョン 事例 クレジット残高 wsl econnreset timeout",
    meta: ["確認日 2026-12-21", "Claude Code 2.1.353", "Codex CLI 0.179.0"],
    sections: [
  {
    "id": "overview",
    "label": "最初に失敗した操作から探す",
    "group": "最初に確認すること"
  },
  {
    "id": "diagnose",
    "label": "実行環境とコマンドの場所を調べる"
  },
  {
    "id": "claude-cred",
    "label": "Claude Code が API 課金のままになる",
    "group": "Claude Code"
  },
  {
    "id": "claude-config",
    "label": "Claude Code の設定が反映されない"
  },
  {
    "id": "claude-er",
    "label": "Claude Code のエラーとツールの不具合"
  },
  {
    "id": "codex-cred",
    "label": "Codex のアカウントと接続先が違う",
    "group": "Codex"
  },
  {
    "id": "codex-config",
    "label": "Codex が設定やプロファイルを読み込まない"
  },
  {
    "id": "codex-er",
    "label": "Codex の通信エラーと承認の再要求"
  },
  {
    "id": "shared",
    "label": "共用端末で別のユーザー名が表示される",
    "group": "端末とリモート接続"
  },
  {
    "id": "machines",
    "label": "新しいパソコンに移行する"
  },
  {
    "id": "headless",
    "label": "SSH・コンテナ・CI での認証"
  },
  {
    "id": "cases",
    "label": "原因の見分け方を学ぶ 4 つの事例",
    "group": "実例で切り分ける"
  },
  {
    "id": "reset",
    "label": "一つだけ元に戻して再確認する",
    "group": "復旧と早見表"
  },
  {
    "id": "map",
    "label": "コマンドと設定ファイルの早見表"
  }
]
  },
  {
    href: "topics/android-crash-anr.ja.html", icon: "⚡", tag: "トラブル解決", color: "#65a30d",
    title: "Android Crash・ANR の調査",
    desc: "Android の例外ログやスレッドの状態から、クラッシュと ANR の原因を絞り込みます。ネイティブコードの調査と再現テストも扱います。",
    keywords: "android anr crash クラッシュ 安定性 firebase play console native スタックトレース ログ トリアージ",
    sections: [
  {
    "id": "overview",
    "label": "全体像と方法論",
    "group": "入門 · 全体像の把握"
  },
  {
    "id": "read-crash",
    "label": "第1課: クラッシュログを読み解く"
  },
  {
    "id": "crash-catalog",
    "label": "頻出 Crash 図鑑と根本解決",
    "group": "実践 · カテゴリ別対策"
  },
  {
    "id": "anr",
    "label": "ANR の徹底解剖：メインスレッドのスナップショットからブロック源を突き止める"
  },
  {
    "id": "native",
    "label": "Native Crash：シグナルからソースコード行へ"
  },
  {
    "id": "toolbox",
    "label": "ツールボックスと活用法：まず「証拠はどこにあるか」を問う",
    "group": "武器庫"
  },
  {
    "id": "consoles",
    "label": "Play Console と Firebase：本番課題を捉える 2 つのレンズ"
  },
  {
    "id": "device-data",
    "label": "実機データの抽出：事故現場を完全に持ち帰る"
  },
  {
    "id": "detective",
    "label": "難解バグの調査術：観測不能を検証可能に変える",
    "group": "エキスパート · 難問とAI"
  },
  {
    "id": "ai-method",
    "label": "AI 連携：証拠の品質が調査の上限を決める"
  },
  {
    "id": "ai-workflow",
    "label": "AI ワークフローとオリジナル crash-triage Skill"
  },
  {
    "id": "governance",
    "label": "ガバナンス体制：対症療法から安定性の複利効果へ"
  }
]
  },
  {
    href: "topics/ai-leverage-guide.ja.html", icon: "🧭", tag: "AI の基礎と活用", color: "#7c3aed",
    title: "AI 入門と活用法",
    desc: "会議メモを作業リストと案内文にまとめます。決定と提案を区別し、事実や不足情報を確認して読み手に合わせて書き直します。",
    keywords: "aiでできること 業務効率化 活用シナリオ ドキュメント作成 週報 リサーチ 学習 データ分析 自動化 生活改善 思考法 プロンプト 落とし穴 初心者 ai学習 ツール選定 ツール比較 gemini chatgpt claude codex deep research vibe coding",
    sections: [
  {
    "id": "map",
    "label": "5 行の記録を確認リストにする",
    "group": "最初の一歩"
  },
  {
    "id": "matrix",
    "label": "最初に試す作業を選ぶ"
  },
  {
    "id": "coding",
    "label": "小さなコード変更を計画して検証する",
    "group": "日常の作業"
  },
  {
    "id": "writing",
    "label": "参加者と運営向けに書き分ける"
  },
  {
    "id": "research",
    "label": "出典と理解度を確かめる"
  },
  {
    "id": "data-auto",
    "label": "自動化の前に集計を確かめる"
  },
  {
    "id": "life",
    "label": "条件に合わせて日常の予定を立てる"
  },
  {
    "id": "tools",
    "label": "作業と環境で選ぶ",
    "group": "ツールを選ぶ"
  },
  {
    "id": "principles",
    "label": "根拠のない 2 つの約束を直す",
    "group": "結果を確かめる"
  },
  {
    "id": "cases",
    "label": "残席は何人分あるか"
  },
  {
    "id": "learning-path",
    "label": "うまくいった手順を再利用する",
    "group": "復習と応用"
  },
  {
    "id": "resources",
    "label": "公式資料、研究、実践例"
  }
]
  },
  {
    href: "topics/prompt-context-engineering.ja.html", icon: "🎯", tag: "AI の基礎と活用", color: "#0891b2",
    title: "プロンプトとコンテキスト設計",
    desc: "同じ資料に異なる指示を与えて結果を比較します。参照範囲や出力形式を決め、失敗例を使って指示の改善を確かめます。",
    keywords: "プロンプト コンテキストエンジニアリング few-shot cot 思考の連鎖 xml ロール プリフィル json 構造化出力 システムプロンプト claude.md agents.md 圧縮 サブエージェント テンプレート ハルシネーション 評価 アンチパターン アテンション マルチモーダル 視覚 rag 出典引用 gpt gemini モデル差異 token 経済学 キャッシュ コスト最適化 インジェクション セキュリティ owasp 実例 a/bテスト モデルルーティング litellm routellm cascade",
    sections: [
  {
    "id": "overview",
    "label": "同じ記録で 2 通りの依頼を比べる",
    "group": "概念"
  },
  {
    "id": "basics",
    "label": "依頼を改善する 7 つの方法",
    "group": "技法"
  },
  {
    "id": "structured",
    "label": "JSON の形式と内容を確認する"
  },
  {
    "id": "multimodal",
    "label": "表の最終行まで読めているか"
  },
  {
    "id": "models",
    "label": "モデル別の指示調整",
    "group": "ユースケース & モデル比較"
  },
  {
    "id": "rag",
    "label": "RAG シナリオにおけるプロンプト設計"
  },
  {
    "id": "context",
    "label": "コンテキストエンジニアリングの核心",
    "group": "エンジニアリング"
  },
  {
    "id": "agentic",
    "label": "自律型エージェント（Agentic）のコンテキスト管理"
  },
  {
    "id": "cost",
    "label": "合格した回答 1 件の費用を測る"
  },
  {
    "id": "routing",
    "label": "モデルルーティングは評価から"
  },
  {
    "id": "security",
    "label": "文書の内容と実行指示を分ける"
  },
  {
    "id": "cases",
    "label": "書き換えと確認方法の 6 例",
    "group": "実践"
  },
  {
    "id": "templates",
    "label": "目的別の依頼文 12 例"
  },
  {
    "id": "eval",
    "label": "変更後も前の例が通るか確かめる"
  },
  {
    "id": "antipatterns",
    "label": "アンチパターン図鑑"
  },
  {
    "id": "tools",
    "label": "Claude Code / Codex における設定階層",
    "group": "実装"
  },
  {
    "id": "resources",
    "label": "リソース & 出典索引"
  },
  {
    "id": "ja-completeness",
    "label": "学習成果と検証チェックリスト"
  }
]
  },
  {
    href: "topics/ai-capability-expansion.ja.html", icon: "🧗", tag: "AI の基礎と活用", color: "#ea580c",
    title: "AI 活用の応用実践",
    desc: "小さな開発課題を使って、得意な分野の考え方を別の分野に応用します。どこまで応用できるかを検証し、次の練習を決めます。",
    keywords: "フルスタック 転換 技術拡張 境界 モバイル android ios web バックエンド サーバ インディ開発 ソロプレナー 個人開発 学習法 メソドロジー 異分野マッピング",
    sections: [
  {
    "id": "mindset",
    "label": "自力で確認できる課題を選ぶ",
    "group": "認識と方法論"
  },
  {
    "id": "engine",
    "label": "見本から一人で作るまでの五段階"
  },
  {
    "id": "mapping",
    "label": "似ている技術の違いを探す"
  },
  {
    "id": "case-studies",
    "label": "Web 画面とバックエンドの実例",
    "group": "実践事例"
  },
  {
    "id": "indie",
    "label": "個人開発の範囲を絞る",
    "group": "深化と定着"
  },
  {
    "id": "learning-system",
    "label": "時間を置いて自力で解く"
  },
  {
    "id": "pitfalls",
    "label": "理解したつもりを見抜く"
  },
  {
    "id": "resources",
    "label": "資料と練習の選び方",
    "group": "リソース"
  }
]
  },
  {
    href: "topics/toolchain-changelog.ja.html", icon: "📅", tag: "更新履歴", color: "#b45309",
    title: "AI ツール更新履歴",
    desc: "公式の更新履歴から、作業に影響する変更を探します。対象バージョンや移行日を調べ、更新後の動作と切り戻し手順を確認します。",
    keywords: "更新 変更 バージョン チェンジログ リリースノート アップグレード 破壊的変更 新機能 廃止 移行 opus 5 sonnet 5 gpt-5.6 サブタスク fork 権限モード 手動 最新",
    sections: [
  {
    "id": "how-to-read",
    "label": "変更履歴の読み方"
  },
  {
    "id": "breaking",
    "label": "最近の更新と移行",
    "quick": true,
    "quickLabel": "破壊的変更の確認"
  },
  {
    "id": "m2026-09",
    "label": "公式更新情報"
  },
  {
    "id": "method",
    "label": "更新と復元の確認"
  }
]
  },
  {
    href: "topics/ops-basics.ja.html", icon: "🛠️", tag: "開発の基礎", color: "#a16207",
    title: "サーバー・ネットワーク・デプロイ",
    desc: "ローカルページのプレビューと公開を試します。ポート、パス、表示中の版を確認し、更新が反映されない原因と切り戻し方を学びます。",
    keywords: "サーバ 運用 デプロイ ネットワーク linux vps ssh systemd nginx リバースプロキシ https tls ssl certbot let's encrypt dns ファイアウォール ufw セキュリティグループ github actions ci cd プロセス管理 ポート パッケージマネージャ apt dnf apk 権限 sudo chmod chown docker コンテナ 秘密鍵 env 環境変数 トラブルシューティング 502 504 ssh接続不能 ディスク枯渇 oom ssl期限切れ 落とし穴 個人開発 フルスタック 基礎 101",
    sections: [
  {
    "id": "intro",
    "label": "手元の告知ページを編集する",
    "group": "はじめに"
  },
  {
    "id": "roadmap",
    "label": "5段階ロードマップ",
    "group": "ロードマップ"
  },
  {
    "id": "stage1",
    "label": "R1 · 現状の棚卸し"
  },
  {
    "id": "stage2",
    "label": "R2 · Linuxの基礎"
  },
  {
    "id": "stage3",
    "label": "R3 · ネットワーク基幹"
  },
  {
    "id": "stage4",
    "label": "公開と切り戻しを練習する"
  },
  {
    "id": "stage5",
    "label": "古い時刻が表示される理由を調べる"
  },
  {
    "id": "m1-1",
    "label": "1.1 サーバーとは何か",
    "group": "モジュール 1 · Linux"
  },
  {
    "id": "m1-2",
    "label": "1.2 3つの抽象概念：ファイルシステム、プロセス、ポート"
  },
  {
    "id": "m1-3",
    "label": "1.3 SSH は単なるログインではない"
  },
  {
    "id": "m1-4",
    "label": "1.4 パッケージマネージャー速引"
  },
  {
    "id": "m1-5",
    "label": "1.5 権限とユーザー管理"
  },
  {
    "id": "m2-1",
    "label": "2.1 HTTP → TCP → IP 階層構造",
    "group": "モジュール 2a · 概念基礎"
  },
  {
    "id": "m2-2",
    "label": "2.2 DNS（ドメインネームシステム）"
  },
  {
    "id": "m2-3",
    "label": "2.3 HTTPS / TLS 暗号化と証明書管理"
  },
  {
    "id": "m2-4",
    "label": "2.4 リバースプロキシ（Reverse Proxy）の役割"
  },
  {
    "id": "m2-5",
    "label": "2.5 ファイアウォールとアクセス制御"
  },
  {
    "id": "m2-6",
    "label": "2.6 アタックサーフェス（攻撃面）の最小化"
  },
  {
    "id": "m2-7",
    "label": "2.7 ポート設計とポート衝突の解消",
    "group": "モジュール 2b · 運用実務"
  },
  {
    "id": "m2-8",
    "label": "2.8 127.0.0.1 vs 0.0.0.0 バインドの違い"
  },
  {
    "id": "m2-9",
    "label": "2.9 VPN とプロキシの使い分け"
  },
  {
    "id": "m2-10",
    "label": "2.10 パブリック IP、NAT、トンネリング技術"
  },
  {
    "id": "m2-11",
    "label": "2.11 ネットワーク調査・デバッグ必須コマンド",
    "group": "モジュール 2c · ツールと進化"
  },
  {
    "id": "m2-12",
    "label": "2.12 HTTP/2 と HTTP/3 (QUIC)"
  },
  {
    "id": "m2-13",
    "label": "2.13 IPv6 の現状とベストプラクティス"
  },
  {
    "id": "m3-1",
    "label": "3.1 本番デプロイ 7ステップ パイプライン",
    "group": "モジュール 3 · デプロイ"
  },
  {
    "id": "m3-2",
    "label": "3.2 systemd によるプロセスのデーモン化と自動再起動"
  },
  {
    "id": "m3-3",
    "label": "3.3 Nginx リバースプロキシ本番テンプレート"
  },
  {
    "id": "m3-4",
    "label": "3.4 Docker 最小セット"
  },
  {
    "id": "m3-5",
    "label": "3.5 GitHub Actions による自動デプロイ"
  },
  {
    "id": "m3-6",
    "label": "3.6 シークレットと環境変数（.env）の安全管理"
  },
  {
    "id": "appA",
    "label": "障害別の確認手順",
    "quick": true,
    "quickLabel": "30秒トラブルシューティング",
    "group": "付録"
  },
  {
    "id": "appB",
    "label": "おすすめリファレンス & 公式情報"
  },
  {
    "id": "appC",
    "label": "重要用語集 (Glossary)"
  },
  {
    "id": "ja-completeness",
    "label": "学習成果と検証チェックリスト"
  }
]
  },
  {
    href: "topics/google-ai-ecosystem.ja.html", icon: "🌐", tag: "開発ツールとモデル", color: "#1a73e8",
    title: "Google AI エコシステム",
    desc: "Gemini Notebook で会議資料を照合し、決定の根拠を確認します。タスクの絞り込みや Gemini API の使い方も試せます。",
    keywords: "google antigravity agy notebooklm ai studio gemini canvas sketch agents agentic cli ide sdk スラッシュコマンド サブエージェント planning mode サンドボックス python sdk source grounding 2m コンテキスト ポッドキャスト パイプライン",
    sections: [
  {
    "id": "intro",
    "label": "3 件の資料から決定事項をまとめる"
  },
  {
    "id": "ch1-1",
    "label": "Gemini Helium の呼び出しと移行確認"
  },
  {
    "id": "ch1-2",
    "label": "キャッシュと総費用"
  },
  {
    "id": "ch1-3",
    "label": "構造化出力と検証",
    "quick": true,
    "quickLabel": "構造化出力ガイド"
  },
  {
    "id": "ch2-1",
    "label": "Gemini Notebook（旧 NotebookLM）の引用を検証"
  },
  {
    "id": "ch2-2",
    "label": "草案、決定、提案を分ける"
  },
  {
    "id": "ch2-3",
    "label": "音声概要と学習"
  },
  {
    "id": "ch3-1",
    "label": "Canvas で絞り込めるボードを作る"
  },
  {
    "id": "ch4-1",
    "label": "Antigravity で実装する"
  },
  {
    "id": "ch-error",
    "label": "エラー処理とデータガバナンス"
  },
  {
    "id": "ch5-1",
    "label": "追加決定でボードの変化を試す"
  }
]
  },
  {
    href: "topics/antigravity-usage.ja.html", icon: "🛸", tag: "開発ツールとモデル", color: "#8b5cf6",
    title: "Antigravity ガイド",
    desc: "デスクトップ、CLI、IDE の使い分けから、ログイン、権限の確認、実行結果の検証、エラーへの対処までを学びます。",
    keywords: "antigravity agy ide cli sdk google gemini サブエージェント mcp カスタムスキル ルール プラグイン サンドボックス バイパス reactive wakeup",
    sections: [
  {
    "id": "sec1",
    "label": "利用形態を選ぶ"
  },
  {
    "id": "sec2",
    "label": "インストールとログイン"
  },
  {
    "id": "sec3",
    "label": "CLI の基本操作",
    "quick": true,
    "quickLabel": "AGY コマンド早見表"
  },
  {
    "id": "sec4",
    "label": "設定と拡張"
  },
  {
    "id": "sec5",
    "label": "バックグラウンドと非対話実行"
  },
  {
    "id": "sec7",
    "label": "権限・サンドボックス・使用量"
  },
  {
    "id": "sec8",
    "label": "症状から調べる",
    "quick": true,
    "quickLabel": "AGY 応急救急室"
  },
  {
    "id": "sec9",
    "label": "検証できる作業手順"
  }
]
  },
  {
    href: "topics/grok-ecosystem-guide.ja.html", icon: "𝕏", tag: "開発ツールとモデル", color: "#d97706",
    title: "Grok・xAI ガイド",
    desc: "X の元の投稿に戻って情報を検証します。用途に合わせてチャット、Grok Bot、Grok Build、API を選び、結果を確かめます。",
    keywords: "xai grok grok3 grok4 grokbuild build colossus x リアルタイム検索 grounding think deepsearch 推論 function calling プロンプトキャッシュ エージェントスウォーム メンフィス",
    sections: [
  {
    "id": "intro",
    "label": "四つの入口と用途"
  },
  {
    "id": "ch1-1",
    "label": "モデルの選択と評価"
  },
  {
    "id": "ch1-2",
    "label": "X 検索と事実確認",
    "quick": true,
    "quickLabel": "Real-Time X 検索ガイド"
  },
  {
    "id": "ch1-3",
    "label": "調査の入力と検証"
  },
  {
    "id": "ch2-1",
    "label": "Grok Bot：継続業務"
  },
  {
    "id": "ch2-3",
    "label": "共有コンピューターと承認"
  },
  {
    "id": "ch2-4",
    "label": "Skills と定期実行"
  },
  {
    "id": "ch3-1",
    "label": "Grok Build：端末での開発"
  },
  {
    "id": "ch3-3",
    "label": "API・キャッシュ・課金"
  },
  {
    "id": "ch4-2",
    "label": "ツール呼び出しの検証"
  },
  {
    "id": "ch4-4",
    "label": "協作例：資料整理と確認"
  },
  {
    "id": "ch5-3",
    "label": "再利用できる依頼文"
  },
  {
    "id": "ch6-1",
    "label": "エラーの調査順序"
  },
  {
    "id": "sub-quotas",
    "label": "プランと使用量"
  },
  {
    "id": "grok-imagine",
    "label": "画像と動画"
  },
  {
    "id": "ch7-1",
    "label": "出典と学習順序"
  }
]
  },
  {
    href: "topics/docker/01-intro.ja.html", icon: "🐳", tag: "開発の基礎", color: "#0284c7",
    title: "Docker 入門からデプロイまで",
    desc: "35 のレッスンでイメージ、コンテナ、データの保存、ネットワーク、Compose を練習します。",
    keywords: "docker コンテナ イメージ レジストリ dockerfile compose デプロイ マイクロサービス 環境構築 入門 ゼロ基礎 ボリューム wsl2 ネットワーク cgroups ヘルスチェック マルチステージ",
    sections: [
  {
    "id": "",
    "href": "topics/docker/01-intro.ja.html",
    "label": "01. プロローグ：エンジニアの世紀の難題"
  },
  {
    "id": "",
    "href": "topics/docker/02-what-is-docker.ja.html",
    "label": "02. 「引っ越し」で理解する Docker"
  },
  {
    "id": "",
    "href": "topics/docker/03-vm-vs-container.ja.html",
    "label": "03. 次元の違い：仮想マシン vs コンテナ"
  },
  {
    "id": "",
    "href": "topics/docker/04-core-components.ja.html",
    "label": "04. 図解：コア3要素のアーキテクチャ"
  },
  {
    "id": "",
    "href": "topics/docker/05-windows-setup.ja.html",
    "label": "05. Windows環境の落とし穴回避ガイド"
  },
  {
    "id": "",
    "href": "topics/docker/06-mac-linux-setup.ja.html",
    "label": "06. Mac & Linux 環境構築プレイブック"
  },
  {
    "id": "",
    "href": "topics/docker/07-registry-mirror.ja.html",
    "label": "07. ミラー設定：ダウンロードの高速化"
  },
  {
    "id": "",
    "href": "topics/docker/08-hello-world.ja.html",
    "label": "08. 最初のコマンドに隠された仕組み"
  },
  {
    "id": "",
    "href": "topics/docker/09-run-detached.ja.html",
    "label": "09. バックグラウンドで動かす Nginx"
  },
  {
    "id": "",
    "href": "topics/docker/10-lifecycle-cmds.ja.html",
    "label": "10. コンテナのライフサイクル制御"
  },
  {
    "id": "",
    "href": "topics/docker/11-exec-into.ja.html",
    "label": "11. 潜入：稼働中コンテナへのアクセス"
  },
  {
    "id": "",
    "href": "topics/docker/12-logs-detective.ja.html",
    "label": "12. 探偵の視点：ログ調査の極意"
  },
  {
    "id": "",
    "href": "topics/docker/13-resource-limits.ja.html",
    "label": "13. リソース制限：OOMクラッシュの防止"
  },
  {
    "id": "",
    "href": "topics/docker/14-healthcheck.ja.html",
    "label": "14. ヘルスチェック：コンテナの自己診断"
  },
  {
    "id": "",
    "href": "topics/docker/15-why-dockerfile.ja.html",
    "label": "15. 手動環境構築からの脱却"
  },
  {
    "id": "",
    "href": "topics/docker/16-dockerfile-syntax.ja.html",
    "label": "16. Dockerfile 構文の完全解説"
  },
  {
    "id": "",
    "href": "topics/docker/17-dockerignore.ja.html",
    "label": "17. .dockerignore 活用ガイド"
  },
  {
    "id": "",
    "href": "topics/docker/18-build-practice.ja.html",
    "label": "第18レッスン：実践：Webプロジェクトのイメージビルド"
  },
  {
    "id": "",
    "href": "topics/docker/19-layer-caching.ja.html",
    "label": "第19レッスン：図解：レイヤーキャッシュの魔法 (最重要!)"
  },
  {
    "id": "",
    "href": "topics/docker/20-frontend-deploy.ja.html",
    "label": "第20レッスン：Vue / React のエレガントなデプロイ"
  },
  {
    "id": "",
    "href": "topics/docker/21-multi-stage.ja.html",
    "label": "第21レッスン：究極の軽量化：マルチステージビルド"
  },
  {
    "id": "",
    "href": "topics/docker/22-ephemeral-data.ja.html",
    "label": "第22レッスン：短命なコンテナと消えるデータ"
  },
  {
    "id": "",
    "href": "topics/docker/23-volumes.ja.html",
    "label": "第23レッスン：究極のデータ保護：ボリューム（Volumes）"
  },
  {
    "id": "",
    "href": "topics/docker/24-bind-mounts.ja.html",
    "label": "第24レッスン：開発の神技：バインドマウント"
  },
  {
    "id": "",
    "href": "topics/docker/25-volume-backup.ja.html",
    "label": "第25レッスン：金庫の引越し：データのバックアップとリストア"
  },
  {
    "id": "",
    "href": "topics/docker/26-network-types.ja.html",
    "label": "第26レッスン：ネットワーク探求：BridgeとHost"
  },
  {
    "id": "",
    "href": "topics/docker/27-container-network.ja.html",
    "label": "第27レッスン：コンテナ間通信：IP直打ちからの脱却、名前で呼ぶ世界へ"
  },
  {
    "id": "",
    "href": "topics/docker/28-why-compose.ja.html",
    "label": "第28レッスン：なぜ Docker Compose が必要なのか？コマンド長文地獄からの脱出"
  },
  {
    "id": "",
    "href": "topics/docker/29-yaml-syntax.ja.html",
    "label": "第29レッスン：YAML構文超速マスター：インデントの作法"
  },
  {
    "id": "",
    "href": "topics/docker/30-compose-up-part1.ja.html",
    "label": "第30レッスン：実践バトル(前編)：Web＋キャッシュ連携の Compose 構築"
  },
  {
    "id": "",
    "href": "topics/docker/31-compose-up-part2.ja.html",
    "label": "第31レッスン：実践バトル(後編)：マイクロサービスネットワークとヘルスチェック連携"
  },
  {
    "id": "",
    "href": "topics/docker/32-env-security.ja.html",
    "label": "第32レッスン：城壁の防御：.env による機密情報・パスワードの保護"
  },
  {
    "id": "",
    "href": "topics/docker/33-system-prune.ja.html",
    "label": "第33レッスン：ディスク大掃除：No space left on device を一掃する"
  },
  {
    "id": "",
    "href": "topics/docker/34-production-root.ja.html",
    "label": "第34レッスン：本番の鉄則：root 実行の絶対禁止と権限制御"
  },
  {
    "id": "",
    "href": "topics/docker/35-cicd-concept.ja.html",
    "label": "第35レッスン：エピローグ：CI/CD 自動化パイプラインと未来への道"
  }
]
  }
];
