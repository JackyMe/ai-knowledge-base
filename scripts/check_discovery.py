#!/usr/bin/env python3
"""Check static metadata, four-language links and the canonical sitemap, offline."""
from collections import Counter, defaultdict
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import runpy
from urllib.parse import quote, urldefrag, urljoin, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
builder = runpy.run_path(str(ROOT / 'scripts/build-discovery.py'))
BRANDS, BASE = builder['BRANDS'], builder['BASE']
localized, url = builder['localized'], builder['url']


class Header(HTMLParser):
    """Parse the actual generated head separately from the string renderer."""

    def __init__(self, document):
        super().__init__()
        self.lang = ''
        self.meta = defaultdict(list)
        self.links = []
        self.canonicals = []
        self.titles = []
        self.schemas = []
        self.capturing = None
        self.feed(document)
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == 'html':
            self.lang = attr.get('lang', '').split('-', 1)[0].lower()
        if tag == 'meta':
            name = (attr.get('name') or attr.get('property') or '').lower()
            self.meta[name].append(attr.get('content'))
        if tag == 'link':
            rel = attr.get('rel', '').lower().split()
            if 'canonical' in rel:
                self.canonicals.append(attr.get('href'))
            if 'alternate' in rel and 'hreflang' in attr:
                self.links.append((attr['hreflang'], attr.get('href')))
        if tag == 'title':
            self.titles.append('')
            self.capturing = tag
        if tag == 'script' and attr.get('type') == 'application/ld+json':
            self.schemas.append('')
            self.capturing = tag

    def handle_endtag(self, tag):
        if self.capturing == tag:
            self.capturing = None

    def handle_data(self, data):
        if self.capturing == 'title':
            self.titles[-1] += data
        elif self.capturing == 'script':
            self.schemas[-1] += data


def check():
    pages = dict(builder['pages']())
    destinations = {url(path): path for path in pages}
    public_urls = set(destinations)
    namespace = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
    sitemap = ET.parse(ROOT / 'sitemap.xml').getroot()
    errors = []
    entries = [entry.findtext(namespace + 'loc', '') for entry in sitemap]
    if sitemap.tag != namespace + 'urlset' or any(entry.tag != namespace + 'url' for entry in sitemap):
        errors.append('Unexpected sitemap format')
    if len(entries) != len(set(entries)):
        errors.append('Duplicate URLs in sitemap')
    for loc in sorted(set(entries) - public_urls):
        errors.append('Unexpected sitemap URL (noncanonical, attachment, redirect or excluded page): ' + loc)
    for loc in sorted(public_urls - set(entries)):
        errors.append('Missing sitemap URL: ' + loc)
    seen = {}
    counts = Counter()
    for path, raw in pages.items():
        def require(condition, explanation):
            if not condition:
                errors.append(f'{path}: {explanation}')

        loc = url(path)
        lang = builder['language'](path)
        counts[lang] += 1
        head_match = builder['HTML_HEAD'].search(raw)
        head = Header(raw[:head_match.end()])
        body = raw[head_match.end():]
        visible = builder['extract_headings'](path, body)
        home = url(localized(Path('index.html'), lang))
        require(lang == head.lang, f'Unexpected page language {head.lang!r}')
        require(path.parts[0] in ('read', 'topics') or loc == home, 'Invalid public path')
        require(head.canonicals == [loc], 'Expected exactly one self canonical without query or fragment')
        expected = {key: url(localized(path, key)) for key in BRANDS}
        expected['x-default'] = expected['zh']
        require(len(head.links) == len(expected) and dict(head.links) == expected, 'Incorrect hreflang links')
        require(set(expected.values()) <= public_urls, 'Missing reciprocal language page')
        require(len(head.titles) == 1 and head.titles[0].strip(), 'Expected one title')
        require(len(head.meta['description']) == 1, 'Expected one meta description')
        if not head.titles or not head.meta['description']:
            continue
        title = head.titles[0]
        description = head.meta['description'][0] or ''
        require(0 < len(description.strip()) <= 200, 'Missing or excessively long description')
        for field, text in [('title', title), ('description', description)]:
            key = lang, field, ' '.join(text.casefold().split())
            require(seen.setdefault(key, path) == path, f'Duplicate {field} shared with {seen[key]}')
        for key, value in {'og:url': loc, 'og:title': title, 'og:description': description,
                           'og:type': 'website' if loc == home else 'article',
                           'og:locale': builder['OG_LANG'][lang], 'og:site_name': BRANDS[lang]}.items():
            require(head.meta[key] == [value], f'Inconsistent {key}')
        preview = Path(f'assets/img/social-preview-{lang}.png')
        has_image = (ROOT / preview).is_file()
        require(head.meta['og:image'] == ([url(preview)] if has_image else []), 'Missing or wrong locale image')
        require(head.meta['twitter:card'] == ['summary_large_image' if has_image else 'summary'], 'Wrong card type')
        if has_image:
            require(head.meta['og:image:alt'] == [BRANDS[lang]], 'Missing preview label')
        if len(head.schemas) != 1:
            require(False, 'Expected one JSON-LD document')
            continue
        try:
            schema = json.loads(head.schemas[0])
        except ValueError as exc:
            require(False, f'Invalid JSON-LD: {exc}')
            continue
        require(schema.get('@context') == 'https://schema.org', 'Unexpected schema vocabulary')
        require(schema.get('url') == schema.get('@id') == loc, 'Inconsistent JSON-LD URL')
        require(schema.get('inLanguage') == lang, 'Inconsistent JSON-LD language')
        require(schema.get('description') == description and schema.get('name') == title, 'Inconsistent metadata')
        require(schema.get('lastReviewed', '') == visible.reviewed, 'Review date must match visible content')
        if loc == home:
            require(schema.get('@type') == 'CollectionPage', 'Missing home page schema')
            expected_destinations = {url(candidate) for candidate in pages
                                     if builder['language'](candidate) == lang and candidate != path}
            static_links = {urljoin(loc, link) for link in visible.links}
            require(expected_destinations <= static_links,
                    f'No static home link for {sorted(expected_destinations - static_links)}')
            directory = schema.get('mainEntity', {})
            listed = [item.get('url') for item in directory.get('itemListElement', [])]
            require(directory.get('@type') == 'ItemList' and len(listed) == directory.get('numberOfItems')
                    and set(listed) == expected_destinations, 'Structured index differs from public pages')
        else:
            require(schema.get('@type') == 'WebPage', 'Missing WebPage schema')
            trail = schema.get('breadcrumb', {}).get('itemListElement', [])
            require([(entry.get('position'), entry.get('item')) for entry in trail] == [(1, home), (2, loc)],
                    'Breadcrumb must match the localized navigation path')
            article = schema.get('mainEntity', {})
            require(article.get('@type') == 'Article' and article.get('url') == loc, 'Incorrect article identity')
            require(article.get('headline') == visible.headline, 'Headline does not match h1')
            if path.parent == Path('read'):
                expected_course = urljoin(loc, visible.course)
                base_url, anchor = urldefrag(expected_course)
                parent = destinations.get(base_url)
                require(article.get('isBasedOn') == expected_course and anchor and parent and
                        parent.parent == Path('topics') and builder['language'](parent) == lang and
                        f'<section id="{anchor}">' in pages[parent] and
                        f'href="../{path.as_posix()}"' in pages[parent],
                        'Standalone guide and course chapter must link to each other')
                require(article.get('citation'), 'Standalone guide is missing its sources')
                answer = re.search(r'<p class="short-answer">(.*?)</p>', body, re.S)
                require(answer and builder['plain'](answer[1]) == description,
                        'Standalone summary differs from the visible answer')
            if path.parent == Path('topics'):
                chapter_ids = re.findall(r'<section\b[^>]*?\bid="([^"]+)"', body)
                require(chapter_ids == list(visible.parts), 'Every course section needs a linked heading')
            parts = article.get('hasPart', [])
            require([part.get('name') for part in parts] == list(visible.parts.values()),
                    'Article headings differ from visible sections')
            require([part.get('url') for part in parts] ==
                    [loc + '#' + quote(anchor) for anchor in visible.parts],
                    'Article links differ from the local section IDs')
            counts['sections'] += len(parts)
            for anchor, entity in [(None, article), *zip(visible.parts, parts)]:
                links = entity.get('citation', [])
                require(links == visible.citations[anchor], f'Unmatched citations at {anchor or "article"}')
                for link in links:
                    require(urlsplit(link).scheme == 'https' and urlsplit(link).hostname and not re.search(r'\s', link),
                            f'Invalid citation link {link!r}')
                counts['citations'] += len(links)
        require(raw == builder['render'](path, raw), 'Regenerate with python3 scripts/build-discovery.py')

    if not pages or len({counts[key] for key in BRANDS}) != 1:
        errors.append(f'Uneven localized coverage: {counts}')
    if not (ROOT / 'robots.txt').is_file() or f'Sitemap: {BASE}sitemap.xml' not in (ROOT / 'robots.txt').read_text():
        errors.append('Missing sitemap reference in robots.txt')
    if errors:
        raise SystemExit('\n'.join(errors))
    print(f'PASS: {len(entries)} canonical URLs, {counts["zh"]} four-language groups, '
          f'{counts["sections"]} chapter links, {counts["citations"]} source references')


if __name__ == '__main__':
    check()
