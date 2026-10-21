#!/usr/bin/env python3
"""Generate a repeatable quality audit for the Chinese topic pages.

This is a content triage tool, not a truth detector. Flags are review queues
that must be checked against the linked primary source before publication.
"""
from __future__ import annotations

import html
import re
from collections import Counter
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOPICS = ROOT / "topics"
OUT = ROOT / "docs" / f"zh-content-audit-{date.today().isoformat()}.md"

TAG_RE = re.compile(r"<[^>]+>")
HEADING_RE = re.compile(r"<h([1-3])\b[^>]*>(.*?)</h\1>", re.I | re.S)
SECTION_RE = re.compile(r'<section\b[^>]*\bid=["\']([^"\']+)["\'][^>]*>', re.I)
SRC_RE = re.compile(r"https?://", re.I)
CONTROL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")
PARA_RE = re.compile(r"<p\b[^>]*>(.*?)</p>", re.I | re.S)

# These terms are intentionally conservative. They identify claims that need
# an explicit source/version, rather than asserting that every occurrence is wrong.
RISK_TERMS = (
    "最强", "第一", "必然", "保证", "无限", "零成本", "100%", "90%", "全部", "实测",
    "绝不", "一定", "完全解决", "不会失败", "永远",
)
DRIFT_TERMS = (
    "Fable", "Mythos", "Sunburst", "Flare", "Sonnet 5", "Opus 5", "Claude 4.6",
    "GPT-Image-2.5", "原生 1M", "2026 年下半年", "2026.09 最新",
)


def text_of(raw: str) -> str:
    return " ".join(html.unescape(TAG_RE.sub(" ", raw)).split())


def is_zh(path: Path) -> bool:
    return (
        path.suffix == ".html"
        and not path.name.endswith((".en.html", ".ja.html", ".ko.html"))
        and "_backup" not in path.parts
    )


def audit(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8", errors="replace")
    headings = [(int(level), text_of(body)) for level, body in HEADING_RE.findall(raw)]
    h1 = [text for level, text in headings if level == 1]
    h2 = [text for level, text in headings if level == 2]
    ids = SECTION_RE.findall(raw)
    paragraphs = [text_of(body) for body in PARA_RE.findall(raw)]
    body = text_of(raw)
    risk = Counter(term for term in RISK_TERMS if term in body)
    drift = Counter(term for term in DRIFT_TERMS if term in body)
    duplicate_h2 = sorted(label for label, count in Counter(h2).items() if label and count > 1)
    duplicate_ids = sorted(label for label, count in Counter(ids).items() if count > 1)
    issues = []
    if len(h1) != 1:
        issues.append(f"H1 数量={len(h1)}")
    if len(h2) < 3:
        issues.append(f"H2 过少={len(h2)}")
    if duplicate_h2:
        issues.append("重复 H2=" + "、".join(duplicate_h2[:3]))
    if duplicate_ids:
        issues.append("重复 ID=" + "、".join(duplicate_ids[:3]))
    if not SRC_RE.search(raw) and not path.parts[-2:] == ("topics", ""):
        issues.append("正文未发现来源链接")
    if CONTROL_RE.search(raw):
        issues.append("含控制字符")
    if max((len(p) for p in paragraphs), default=0) > 420:
        issues.append("存在超长段落")
    return {
        "path": path.relative_to(ROOT).as_posix(),
        "chars": len(body),
        "h1": len(h1),
        "h2": len(h2),
        "sections": len(ids),
        "sources": len(SRC_RE.findall(raw)),
        "longest": max((len(p) for p in paragraphs), default=0),
        "risk": dict(risk),
        "drift": dict(drift),
        "issues": issues,
    }


def main() -> None:
    rows = [audit(path) for path in sorted(TOPICS.rglob("*.html")) if is_zh(path)]
    rows.sort(key=lambda row: (not row["issues"], row["path"]))
    flagged = [row for row in rows if row["issues"] or row["risk"] or row["drift"]]
    lines = [
        f"# 中文内容审计（{date.today().isoformat()}）",
        "",
        f"> 范围：{len(rows)} 个中文页面（含 Docker 35 课）。本报告是审计队列，不把规则命中直接当作事实错误；高变化结论须回到页面中的一手来源逐项核验。",
        "",
        "## 统一验收标准",
        "",
        "- 每页有一个清晰 H1，章节顺序围绕目标、概念、操作、验证、边界和延伸阅读展开。",
        "- 高变化事实标明适用产品/版本与核对日期，优先链接官方文档；价格、额度、模型名和权限不写成永久承诺。",
        "- 每个实战例子给出输入、动作、预期输出和失败时的排查路径；示例与实测结果分开。",
        "- 长段落拆成可扫描的段落、表格或步骤；术语首次出现时给出中文解释和英文原名。",
        "- 规则命中项须人工复核，不能仅靠关键词扫描决定删除或保留。",
        "",
        "## 统计",
        "",
        f"- 页面总数：{len(rows)}；需要人工复核：{len(flagged)}。",
        f"- 含来源链接页面：{sum(row['sources'] > 0 for row in rows)}；含控制字符页面：{sum('含控制字符' in row['issues'] for row in rows)}。",
        "",
        "## 逐页结果",
        "",
        "| 页面 | 正文字数 | H1 | H2 | section | 来源链接 | 最长段落 | 需处理 |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
    ]
    for row in rows:
        notes = row["issues"][:]
        if row["risk"]:
            notes.append("风险词=" + "、".join(row["risk"]))
        if row["drift"]:
            notes.append("漂移词=" + "、".join(row["drift"]))
        lines.append(
            f"| `{row['path']}` | {row['chars']} | {row['h1']} | {row['h2']} | {row['sections']} | {row['sources']} | {row['longest']} | {'；'.join(notes) or '通过初筛'} |"
        )
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"写入 {OUT.relative_to(ROOT)}：{len(rows)} 页，{len(flagged)} 页进入人工复核队列")


if __name__ == "__main__":
    main()
