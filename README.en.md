# AI Knowledge Base

A static reference website for AI workflows, coding tools, design, troubleshooting, and engineering fundamentals. Available in Chinese, English, Japanese, and Korean.

[Website](https://jackyme.github.io/ai-knowledge-base) · [中文](README.md)

Eight categories contain 19 topics, with 317 chapter destinations in Chinese, 340 in English and Korean, and 344 in Japanese, including 35 Docker lessons. The homepage supports category filtering, expandable chapters, full-text search, keyboard shortcuts, and reading history. Articles share navigation, pagination, dark mode, and scrollable tables.

The December 15 update covers release notes, long-running tasks and cross-browser navigation. The Chinese courses contain 64 learning units. Localized reference tables retain their October 20, 2026 snapshot.

## Run locally

```sh
npm run dev -- --listen 4173
```

No build step or frontend framework is required. The command uses `npx serve`, which may download the development server on first use.

## Maintain content

Home documents live in `index*.html`; topic and chapter registrations in `assets/js/topics*.js`; articles in `topics/`; Docker lessons in `topics/docker/`. Files in `topics/_backup/` are excluded from active indexes.

Keep all four language registries in sync when changing chapters. Preserve old anchors when merging sections. Rebuild and validate:

```sh
python3 scripts/build-workshop.py
python3 scripts/build-search-index.py
python3 scripts/check_content_structure.py
python3 scripts/check_static_links.py
python3 scripts/check_codex_reference.py
git diff --check
```

The structure check requires Node.js. The Codex audit uses Python 3.11+ and the standard library by default; `--json-schema` additionally requires `jsonschema`. Content combines official-source summaries with illustrative workflows. Examples are not universally runtime-tested. Verify current versions, pricing, and account permissions with the relevant official documentation and your environment.

See the [review record](docs/content-review-2026-09-09.md) and [code license](LICENSE).


## Chapter navigation and release verification (2026-10-21)

Home chapter lists mirror guide groups. Reading pages include chapter position, a chapter map and browser history. See the [audit](docs/navigation-release-audit-2026-10-21.md).

```sh
# With a local server on port 4173 and Playwright available
node scripts/check_navigation.cjs
node scripts/check_site_layout.cjs
# After committing: package public files from HEAD
python3 scripts/package_site.py /tmp/ai-knowledge-base.zip
```
