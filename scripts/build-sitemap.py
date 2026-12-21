#!/usr/bin/env python3
"""Generate one sitemap entry per public homepage and active topic page."""
from pathlib import Path
from xml.sax.saxutils import escape

root = Path(__file__).resolve().parent.parent
base = 'https://jackyme.github.io/ai-knowledge-base'
homepages = sorted(root.glob('index.*.html'))
topics = sorted((root / 'topics').rglob('*.html')) + sorted((root / 'read').glob('*.html'))
active_topics = (
    path for path in topics
    if not any(part.startswith(('.', '_')) for part in path.relative_to(root).parts)
    and '<meta name="robots" content="noindex">' not in path.read_text(encoding='utf-8')
)
urls = [f'{base}/index.html']
urls.extend(f'{base}/{path.relative_to(root).as_posix()}' for path in [*homepages, *active_topics])
entries = '\n'.join(f'  <url><loc>{escape(url)}</loc></url>' for url in urls)
(root / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    f'{entries}\n</urlset>\n', encoding='utf-8'
)
print(f'Sitemap: {len(urls)} public pages')
