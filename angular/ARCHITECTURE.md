# Architecture — Angular frontend

The Angular app uses a vertical-slice (feature-first) structure. Code is grouped
by business capability, not by a single global collection of components or services.
All pages remain standalone and loaded through lazy entry points.

```text
src/
  main.ts
  app/
    app.config.ts
    app.routes.ts
    core/
      data/             # cached HTTP transport + public site metadata
      storage/          # v1 persisted state, codec and backup
      notifications/    # transient toast notifications
      privacy/          # opt-in local metrics
      pwa/              # service worker registration
    layout/
      app-shell/
      site-header/
      site-footer/
      privacy-settings/
    features/
      home/pages/
      recipes/
        domain/         # recipe contracts, categories
        data-access/    # recipe catalog, favorites/notes/filter
        pages/          # list and detail route composition
        ui/             # card, cooking timer, image fallback
      school/
        domain/         # lesson contracts and school navigation
        data-access/    # school catalog and learning progress
        pages/          # library and lesson
        ui/             # content blocks and lesson navigation
      discovery/
        domain/         # workshops, videos and editorial discovery contracts
        data-access/    # discovery and curation loaders
        pages/          # workshops and videos
        ui/             # individual workshop/video cards
      planner/
        domain/         # weekly slots and pure grocery aggregation
        data-access/    # meal-plan state and actions
        pages/          # weekly planning
      search/
        domain/         # pure scoring
        pages/          # unified search
    shared/
      utils/            # generic formatting, text, links, file download
```

## Dependency rules

- `shared` is reusable and must not import features, layout or core.
- `core` handles infrastructure, may use shared helpers, never imports a feature.
- `domain` is independent of Angular and depends only on domain contracts or
  framework-independent shared functions. E.g., planner uses the recipe contract.
- `data-access` owns loading, mutations and reactive state, and can use core,
  domain, and other features' data-access contracts. Never imports pages or UI.
- `pages` compose data and UI; no page imports another page. The only cross-feature
  UI currently reused is the recipe card on the home page.
- `layout` composes persistent app chrome; may use feature data-access contracts.
- `app.routes.ts` wires lazy pages and resolvers; `main.ts` only starts the app.
- Use `@core/`, `@features/`, `@shared/`, `@layout/` aliases, not long relative paths.
- Keep each component's template beside its class. Avoid wildcard barrels, and
  keep a feature's public lazy entry explicit (discovery groups its two pages).

The Python architecture tests check boundaries, dependency cycles,
template colocation, lazy routes and the single HTTP/localStorage access boundary.
Node domain tests cover grocery calculations, backup normalization and formatting.
The existing harness still executes all content, performance and browser tests.

## Data flow and ownership

Generated public JSON → PublicDataLoader → owning feature catalog → page/UI.
The transport caches concurrent requests and allows retry after errors.
No editorial queue is exposed and canonical source files remain unchanged.

User actions → feature store → PersonalStateStore → localStorage. Each feature
owns its business actions but uses the **same v1 persistent payload** so existing
backups and user data continue to work. BackupService validates IDs passed by
the planner, not by importing feature code into core. LocalMetrics and
ToastService have separate lifecycles from persisted personal state.

The global CSS and old static frontend stay in `assets/` for visual compatibility
and rollback. No redesign, backend, new runtime dependency or budget increase
is part of this refactor.
