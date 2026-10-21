#!/usr/bin/env python3
"""Accurate integrity audit for the active four-language site."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANG_SUFFIX = {"zh": ".html", "en": ".en.html", "ja": ".ja.html", "ko": ".ko.html"}


def active_html():
    return sorted(p for p in ROOT.rglob("*.html") if "_backup" not in p.parts and "node_modules" not in p.parts and ".superpowers" not in p.parts)


def language(path):
    for lang, suffix in (("en", ".en.html"), ("ja", ".ja.html"), ("ko", ".ko.html")):
        if path.name.endswith(suffix):
            return lang
    return "zh"


def stem(path):
    rel = path.relative_to(ROOT).as_posix()
    return rel[: -len(LANG_SUFFIX[language(path)])]


def page_issues(files):
    issues = []
    for path in files:
        rel = path.relative_to(ROOT).as_posix()
        raw = path.read_text(encoding="utf-8", errors="replace")
        if re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", raw):
            issues.append(f"{rel}: control character")
        redirect = path.name in {f'codex-config{suffix}' for suffix in LANG_SUFFIX.values()} and 'location.replace' in raw and 'rel="canonical"' in raw
        if not redirect and "i18n.js" not in raw:
            issues.append(f"{rel}: missing i18n.js")
        if not redirect and 'class="lang-switcher"' not in raw:
            issues.append(f"{rel}: missing language switcher")
        expected = {"zh": "zh-CN", "en": "en", "ja": "ja", "ko": "ko"}[language(path)]
        if f'lang="{expected}"' not in raw:
            issues.append(f"{rel}: wrong html lang")
        ids = re.findall(r'\bid=["\']([A-Za-z0-9_-]+)["\']', raw)
        if len(ids) != len(set(ids)):
            issues.append(f"{rel}: duplicate id")
    return issues


def counterpart_issues(files):
    by_lang = {lang: {stem(path) for path in files if language(path) == lang} for lang in LANG_SUFFIX}
    base = by_lang["zh"]
    issues = []
    for lang in ("en", "ja", "ko"):
        issues.extend(f"missing {lang}: {item}" for item in sorted(base - by_lang[lang]))
        issues.extend(f"extra {lang}: {item}" for item in sorted(by_lang[lang] - base))
    return issues


def link_issues(files):
    known = {p.relative_to(ROOT).as_posix() for p in files}
    known.update(p.relative_to(ROOT).as_posix() for p in (ROOT / "assets").rglob("*") if p.is_file())
    issues = []
    for path in files:
        rel = path.relative_to(ROOT).as_posix()
        lang = language(path)
        for target in re.findall(r'(?:href|src)=["\']([^"\']+)["\']', path.read_text(encoding="utf-8", errors="replace")):
            if target.startswith(("http:", "https:", "mailto:", "javascript:", "data:", "#", "//")):
                continue
            target_file = target.split("#", 1)[0]
            if not target_file:
                continue
            resolved = (path.parent / target_file).resolve()
            try:
                resolved_rel = resolved.relative_to(ROOT).as_posix()
            except ValueError:
                issues.append(f"{rel}: outside-root link {target}")
                continue
            if resolved_rel not in known:
                issues.append(f"{rel}: missing target {target}")
            elif resolved_rel.endswith(".html") and lang != "zh" and not resolved_rel.endswith(LANG_SUFFIX[lang]):
                issues.append(f"{rel}: cross-language target {target}")
    return issues


def index_issues():
    issues = []
    for lang, name in (("zh", "search-index.js"), ("en", "search-index-en.js"), ("ja", "search-index-ja.js"), ("ko", "search-index-ko.js")):
        path = ROOT / "assets" / "js" / name
        if not path.exists():
            issues.append(f"missing index: {name}")
            continue
        match = re.search(r"const CONTENT_INDEX=(\[.*\]);\s*$", path.read_text(encoding="utf-8", errors="replace"), re.S)
        if not match:
            issues.append(f"unparseable index: {name}")
            continue
        try:
            data = json.loads(match.group(1))
        except json.JSONDecodeError as exc:
            issues.append(f"invalid JSON {name}: {exc}")
            continue
        if not isinstance(data, list):
            issues.append(f"index is not a list: {name}")
    return issues


def main():
    files = active_html()
    counts = {lang: sum(language(path) == lang for path in files) for lang in LANG_SUFFIX}
    issues = page_issues(files) + counterpart_issues(files) + link_issues(files) + index_issues()
    print("=== Active four-language integrity audit ===")
    print("pages: " + ", ".join(f"{lang}={counts[lang]}" for lang in ("zh", "en", "ja", "ko")))
    print(f"issues: {len(issues)}")
    for issue in issues:
        print(" - " + issue)
    raise SystemExit(1 if issues else 0)


if __name__ == "__main__":
    main()
