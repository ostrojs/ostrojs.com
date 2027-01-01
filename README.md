# ostrojs.com

Static website for https://ostrojs.com: the homepage, legal pages and the documentation, built from the Markdown in [ostrojs/docs](https://github.com/ostrojs/docs).

There is no server or database. `npm run build` produces plain files in `dist/`.

## Build

```bash
npm install
npm run build          # clones ostrojs/docs (2.x and 1.x), bundles assets, generates pages
npm run preview        # serves dist/ on http://localhost:4173
```

To build against a local copy of the docs (folders `2.x/` and `1.x/`):

```bash
DOCS_LOCAL=../docs-checkouts npm run docs:fetch && npm run build:assets && npm run build:pages
```

## What gets generated

| Output | Source |
| :--- | :--- |
| `/`, `/privacy`, `/terms`, `/404.html` | `src/views/*.html` with the original OstroJS CSS |
| `/docs/<version>/<slug>` | `ostrojs/docs` Markdown, rendered by `scripts/lib/template-doc.mjs` |
| `/search-index-<version>.json` | MiniSearch index built from the Markdown headings and text |
| `/llms.txt`, `/llm/<version>/<slug>`, `/api/ai/context` | Generated from the same Markdown for AI assistants |
| `/site.xml` | Sitemap of every page |

## Layout

- `scripts/build-pages.mjs` orchestrates the build; helpers are in `scripts/lib/`.
- `src/js/document.js` runs the docs UI (sidebar, TS/JS tabs, copy buttons); `src/js/docs-search.js` runs search.
- `edge.config.json` holds redirects, rewrites and headers; the build turns it into Cloudflare `_redirects` and `_headers`.
- `wrangler.jsonc` is the Cloudflare config; `.github/workflows/` deploys previews (one per PR) and production.

Documentation content changes belong in [ostrojs/docs](https://github.com/ostrojs/docs). Open pull requests here only for site code or design, against `dev` from a fork.
