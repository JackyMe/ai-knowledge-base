# AI Knowledge Base

[English edition](https://jackyme.github.io/ai-knowledge-base/index.en.html) · [中文](README.md)

Explore 21 topics in Chinese, English, Japanese and Korean. The eight guided projects cover first prompts, reporting, evidence checks, coding, design, troubleshooting, deployment and evaluating AI work. Each language has eight standalone reference pages. The site includes 35 Docker lessons per language.

## Try a project

- [Look up coding commands and keyboard shortcuts](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.en.html). Compare how eight coding tools handle a task, try the [duplicate-title exercise](https://jackyme.github.io/ai-knowledge-base/topics/shortcuts.en.html#lab) and download your favorites.

- [Follow a reading list from setup to browser testing](https://jackyme.github.io/ai-knowledge-base/index.en.html?route=code#learning). Test two books with the same title and verify which one survives a filtered deletion.
- [Clean 54 spreadsheet rows and produce three slides](https://jackyme.github.io/ai-knowledge-base/index.en.html?route=report#learning). Check the denominator and distinguish people from feedback mentions.
- [Grade four runs of a shopping cart](https://jackyme.github.io/ai-knowledge-base/topics/field-guide.en.html#grade). The final count alone misses two mistakes.
- [Choose between Skydive and Codex voice](https://jackyme.github.io/ai-knowledge-base/read/codex-skydive.en.html). Check eligibility, microphone permissions and stopping controls.
- [Find the first failing step in a setup](https://jackyme.github.io/ai-knowledge-base/topics/env-auth-clinic.en.html). Compare the terminal, project and account before changing settings.

The browser saves progress and bookmarks locally. Chapter completion is manual. Product access and settings can vary by plan, region and client. The [Codex field lookup](https://jackyme.github.io/ai-knowledge-base/read/codex-config-reference.en.html) covers 341 documented fields with a separate October 20, 2026 archive. The [Claude Code settings exercise](https://jackyme.github.io/ai-knowledge-base/read/claude-code-config-auth.en.html) covers scope, merging changes and undoing one preference.

## Preview

Run `python3 -m http.server 4173 --bind 127.0.0.1` from the repository root and open [the local English page](http://127.0.0.1:4173/index.en.html). The committed site works without a build step.

## Maintain content

Source material lives in `content/`, `topics/`, the homepages and `assets/js/topics*.js`. The reference builder also generates the static homepage directory and links to the full course. The discovery builder writes the metadata, including per-language URLs and source references. Review its GUIDES table alongside the articles.

Use Python 3.11+ and Node.js 20+ for a full rebuild and verification.

```sh
python3 scripts/build-learning-guides.py
python3 scripts/build-workshop.py
python3 scripts/build-field-guide.py
python3 scripts/build-shortcuts.py
python3 scripts/build-reference.py
python3 scripts/build-search-index.py
python3 scripts/build-sitemap.py
python3 scripts/build-discovery.py
python3 scripts/check_content_structure.py
python3 scripts/check_static_links.py
python3 scripts/check_translation_parity.py
python3 scripts/check_discovery.py
node scripts/check_language_routes.cjs
python3 scripts/check-learning-content.py
python3 scripts/check-shortcuts.py
node scripts/check-shortcut-search.cjs
python3 scripts/check_codex_reference.py
git diff --check
```

With Playwright and the preview running, use `node scripts/check-reader.cjs` for the guided projects, search, saved work, offline directory and interaction checks. Use `node scripts/check-shortcuts.cjs` for coding tools, filtered search, keyboard actions and downloaded practice files. Use `node scripts/check-config-lookup.cjs` to test current fields, archived links, filtering, and language switching. Set `LAYOUT_BROWSER` to `chromium`, `firefox` or `webkit` for cross-engine testing. See the [full test list](README.md) and [license](LICENSE).
