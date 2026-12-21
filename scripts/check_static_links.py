"""Validate local page links, fragments, and static assets in all four languages."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.duplicates = set()
        self.links = []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        anchor = attrs.get('id')
        if anchor:
            if anchor in self.ids:
                self.duplicates.add(anchor)
            self.ids.add(anchor)
        if attrs.get('href'):
            self.links.append((attrs['href'], attrs.get('hreflang')))
        if attrs.get('src'):
            self.links.append((attrs['src'], None))


def locale(path):
    for lang in ('en', 'ja', 'ko'):
        if path.name.endswith(f'.{lang}.html'):
            return lang
    return 'zh'


def main():
    paths = sorted([
        *ROOT.glob('*.html'),
        *(ROOT / 'read').glob('*.html'),
        *(path for path in (ROOT / 'topics').rglob('*.html')
          if not any(part.startswith(('.', '_')) for part in path.relative_to(ROOT).parts)),
    ])
    pages = {path: Page(path) for path in paths}
    errors = []
    for path, page in pages.items():
        relative = path.relative_to(ROOT)
        for anchor in sorted(page.duplicates):
            errors.append(f'{relative}: duplicate ID #{anchor}')
        for href, alternate in page.links:
            target = urlsplit(href)
            if target.scheme or target.netloc or '${' in href:
                continue
            if target.path.startswith('/'):
                destination = (ROOT / unquote(target.path).lstrip('/')).resolve()
            elif target.path:
                destination = (path.parent / unquote(target.path)).resolve()
            else:
                destination = path
            if destination == ROOT / 'sitemap.xml' and destination.is_file():
                continue
            if destination not in pages:
                if not (destination.is_relative_to(ROOT / 'assets') and destination.is_file()):
                    errors.append(f'{relative}: missing target {href}')
                continue
            if locale(path) != locale(destination) and alternate != locale(destination):
                errors.append(f'{relative}: unexpected language in {href}')
            if target.fragment and unquote(target.fragment) not in pages[destination].ids:
                errors.append(f'{relative}: missing fragment {href}')
    print(f'Checked {len(paths)} HTML files, {len(errors)} link or ID errors')
    if errors:
        print('\n'.join(errors))
        raise SystemExit(1)


if __name__ == '__main__':
    main()
