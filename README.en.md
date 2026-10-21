# AI Knowledge Base

A static reference website for AI workflows, coding tools, design, troubleshooting, and engineering fundamentals. Available in Chinese, English, Japanese, and Korean.

[Website](https://aidoc-zq.netlify.app) · [中文](README.md)

Six categories contain 18 topics, with 284 chapter destinations in Chinese, English and Korean, and 288 in Japanese, including 35 Docker lessons. The homepage supports category filtering, expandable chapters, full-text search, keyboard shortcuts, and reading history. Articles share navigation, pagination, dark mode, and scrollable tables.

The Codex and Claude Code guides were reviewed on 2026-10-20. The seven integrated [config.toml chapters](topics/codex-guide.en.html#config-auth) provide a localized setup digest and complete structural inventory; detailed per-field commentary is available in the Chinese edition. The 2026-10-21 reading update adds searchable field entries, folded schema details, mobile table cards and separate code-copy toolbars.

## Run locally

```sh
npm run dev -- --listen 4173
```

No build step or frontend framework is required. The command uses `npx serve`, which may download the development server on first use.

## Maintain content

Home documents live in `index*.html`; topic and chapter registrations in `assets/js/topics*.js`; articles in `topics/`; Docker lessons in `topics/docker/`. Files in `topics/_backup/` are excluded from active indexes.

Keep all four language registries in sync when changing chapters. Preserve old anchors when merging sections. Rebuild and validate:

```sh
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
