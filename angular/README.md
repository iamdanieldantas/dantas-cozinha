# Dantas Cozinha — Angular

Frontend Angular 22.3.4 / CLI 22.3.2, TypeScript 6, standalone components,
signals, Angular Router with lazy-loaded views and hash routing suitable for GitHub Pages.
See [ARCHITECTURE.md](ARCHITECTURE.md) for the feature hierarchy, dependency rules and state ownership.
The previous static frontend remains in the repository temporarily as an explicit
rollback reference; it is not copied to the Angular release artifact.

## Local development

Use Node 24 (minimum 24.15), Python 3.12 and npm.

From the repository root:

```sh
npm ci --prefix angular
python scripts/build_angular_data.py
npm --prefix angular start
```

For production and validation:

```sh
python scripts/build_angular_site.py
python -m playwright install chromium
python -m harness.runner --mode review --browser
```

The publishable output is `angular/dist/browser/`. Test it under a static HTTP
server including the GitHub Pages project prefix. Do not deploy from the branch.

## Content and routes

Canonical content remains in `content/*.json`; the existing build and validation
of `assets/data.js` are retained for the editorial automation and rollback.
The Angular build exports only public JSON domains into `data/`; internal
`curatedQueue`, `releaseHistory` and `curationPolicy` are excluded. Data and route
chunks load on demand; an installed service worker precaches public resources to
support offline use. Remote images remain online-only. Old `#receita/<id>` and
`#aula/<id>` links still resolve; Angular also supports the canonical `#/...`
hash spelling. The Python generator continues to create crawlable
`/receitas/<id>/` pages and the sitemap.

The state key `dantas-cozinha-v1` and backup version 1 are preserved, including
notes, favorites, meal plans, checked groceries and completed lessons.
Metrics are opt-in and local; no authentication, telemetry or backend was added.

## Performance

Legacy budget remains unchanged (including 45,000 gzip bytes for data.js).
Angular separately gates all public data at 45,000 gzip bytes, initial JS/CSS
at 92,000 gzip bytes and lazy JS at 28,000 gzip bytes. The framework adds initial
transfer overhead; these are new measured budgets, not a claim that Angular is
lighter than the legacy app. The production build does not serve legacy JS.

The release workflow uses the exact artifact validated by the harness, and
checks the public files against that artifact after deployment. Human approval
and merge remain mandatory; no automated merge or direct publish.
