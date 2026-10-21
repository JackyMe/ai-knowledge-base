#!/usr/bin/env python3
"""Check section-level translation parity against the Chinese source."""
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANGS = {"zh": ".html", "en": ".en.html", "ja": ".ja.html", "ko": ".ko.html"}
MIN_CHARS = 24


class Sections(HTMLParser):
    def __init__(self):
        super().__init__(); self.current = None; self.data = {}; self.headings = {}
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "section" and attrs.get("id"):
            self.current = attrs["id"]; self.data[self.current] = []
        elif tag in ("h2", "h3") and self.current:
            self.headings.setdefault(self.current, [])
    def handle_endtag(self, tag):
        if tag == "section": self.current = None
    def handle_data(self, data):
        if self.current: self.data[self.current].append(data)


def parse(path):
    parser = Sections(); parser.feed(path.read_text(encoding="utf-8", errors="replace"))
    return {key: len("".join(value).replace(" ", "").replace("\n", "")) for key, value in parser.data.items()}


def lang(path):
    for name in ("en", "ja", "ko", "zh"):
        suffix = LANGS[name]
        if path.name.endswith(suffix): return name
    return "zh"


def main():
    files = [p for p in (ROOT / "topics").rglob("*.html") if "_backup" not in p.parts]
    stems = {p.relative_to(ROOT / "topics").as_posix()[:-len(LANGS["zh"])] for p in files if lang(p) == "zh"}
    findings = []
    for stem in sorted(stems):
        source = parse(ROOT / "topics" / (stem + LANGS["zh"]))
        for name in ("en", "ja", "ko"):
            target_path = ROOT / "topics" / (stem + LANGS[name])
            if not target_path.exists():
                findings.append(f"missing {name}: topics/{stem}{LANGS[name]}"); continue
            target = parse(target_path)
            missing = set(source) - set(target)
            if missing:
                findings.append(f"missing sections {name}: topics/{stem}{LANGS[name]}#{','.join(sorted(missing))}")
            for section in source:
                chars = target.get(section, 0)
                if chars < MIN_CHARS:
                    findings.append(f"near-empty {name}: topics/{stem}{LANGS[name]}#{section} chars={chars}")
    print(f"=== Translation parity audit (required sections, minimum {MIN_CHARS} non-space characters) ===")
    print(f"Chinese source topics: {len(stems)}")
    print(f"Findings: {len(findings)}")
    for finding in findings: print(" - " + finding)
    raise SystemExit(1 if findings else 0)


if __name__ == "__main__": main()
