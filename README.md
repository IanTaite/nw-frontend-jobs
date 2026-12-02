# Frontend Developer roles – North West England

An Angular 22 site (standalone components and signals) styled with Tailwind CSS 4. It loads `jobs.json` when the page opens, so new data shows up without a rebuild.

```bash
pnpm install
pnpm ng serve                      # dev server on http://localhost:4200
pnpm ng build                      # outputs dist/jobs-site/browser (fully static)
node scripts/verify-jobs.mjs --candidates new.json   # merge by id (keeps firstSeen), re-check URLs, move closed ones to `closed`, stamp updatedAt
```

- `public/jobs.json`: the data (`updatedAt`, `sources`, `jobs[]`)
- `public/jobs.schema.json`: the JSON Schema
- `refresh-jobs.md`: how the hourly refresh works
- `.github/workflows/pages.yml`: GitHub Pages deploy (runs once the repo exists on GitHub)

`<base href="./">` is relative, so the build works at a domain root or under a sub-path such as `/<repo>/` on GitHub Pages.

## End-to-end tests

Playwright tests in `e2e/` run in Chromium, Firefox, WebKit, and an iPhone viewport. They stub `jobs.json` in the browser, so they do not read the live feed in `public/jobs.json`. The dev server is used at `http://localhost:4200/` because the base href is relative.

```bash
pnpm exec playwright test     # headless; starts `ng serve` when it is not already running
pnpm e2e                      # same suite through the Angular e2e target
pnpm e2e:ui                   # interactive Playwright UI
```

`pnpm install` downloads the browsers, except when `CI` is set. On a Mac, refresh them with `pnpm exec playwright install`. After a run, `pnpm exec playwright show-report` opens the HTML report.
