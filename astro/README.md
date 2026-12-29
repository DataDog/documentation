# Astro docs

This folder contains the Astro-rendered portion of the docs site. The API reference docs (anything with a URL containing `/api/`) are live on Astro. The rest of the Astro docs are in development.

## Status of the migration from Hugo to Astro

Only the API docs have been migrated from Hugo to Astro.

| Doc type | Description | Status |
| --- | --- | --- |
| API docs | The API reference under `/api/`. Generated from the OpenAPI spec bundle and SDK code examples, and prerendered at build time. | Live. |
| Product docs | All other docs. `.mdoc` files in `src/content/en/`, rendered on demand (SSR). | Proof of concept only. Only test fixtures in `dd_e2e/`. |
| Single-sourced docs | Docs located in other repositories or content-management systems. These are imported into our build. | Development not started. |

## Build the Astro docs locally

### Prerequisites

- Node.js >= 24 (see [`.nvmrc`][2]; `nvm use` picks it up)
- Yarn 4 via Corepack (pinned by the `packageManager` field). Enable it once with `corepack enable`.

### Getting started

```bash
cd astro
yarn install
yarn playwright install chromium   # browser tests only
yarn dev
```

The dev server starts at **http://localhost:4321**. The first page you visit will take several seconds to load, but the site should behave normally after that.

### Validate a spec change

`yarn validate:spec --from <dir>` checks that an API spec renders, without publishing anything. `<dir>` holds `v1/full_spec.yaml` and `v2/full_spec.yaml`. The command stages that spec, runs the full-spec integration tests (including dangling `$ref`, duplicate `operationId` and undeclared tag checks), and builds every API page. Add `--tests-only` to skip the page build. The `datadog-api-spec` repository runs this as a required check on spec pull requests.

### Component documentation and testing

You can view the component test pages at [http://localhost:4321/dd_e2e/][3].

`yarn dev` is not an accurate representation of how JavaScript will run on the production site. If you need to preview interactive behavior:

1. Run `yarn build:en` (for English only) or `yarn build` (all languages) to create an accurate `dist` folder.
2. Run `yarn preview`. The component test pages will be at [http://localhost:4322/dd_e2e/][4].

### Other commands

| Command              | Description                                 |
| -------------------- | ------------------------------------------- |
| `yarn build`         | Production build to `dist/`                 |
| `yarn preview`       | Preview the production build locally        |
| `yarn typecheck`     | Type-check the project                      |
| `yarn format`        | Format files with Prettier                  |
| `yarn test`          | Type-check, then run unit and browser tests |
| `yarn test:headless` | Run unit tests (Vitest)                     |
| `yarn test:browser`  | Run browser tests (Playwright)              |

### Testing

#### Unit tests (Vitest)

```bash
yarn test:headless
```

#### Browser tests (Playwright)

Playwright starts a dev server automatically. If you already have `yarn dev` running on port 4321, it reuses it.

```bash
yarn test:browser
```

Useful flags:

| Flag                 | Purpose                                                                |
| -------------------- | ---------------------------------------------------------------------- |
| `Tabs/tests`         | Run only the spec files whose path matches                             |
| `--ui`               | Interactive UI mode: time-travel, re-run individual tests, inspect DOM |
| `--headed`           | Watch tests run in a real Chromium window                              |
| `--debug`            | Step through with the Playwright Inspector                             |
| `--update-snapshots` | Regenerate screenshot baselines after an intentional visual change     |

After a failed run, open the HTML report for side-by-side diffs of expected vs. actual screenshots:

```bash
yarn playwright show-report
```

### Preview the blended Hugo/Astro site locally

NOTE: This is not necessary for most development work. It's mainly useful for testing view transitions between the sites, to verify that navigation between them is seamless.

To test a blended version of the docs site that contains both Astro and Hugo pages, similar to how the sites are blended in production, you can run both sites behind the Caddy proxy at [Caddyfile][5].

Before you start:

- Install [Caddy][6].
- Install Hugo's dependencies with `cd hugo && make dependencies`.

In three terminal tabs, from the repo root:

```bash
cd hugo && make start-proxied   # Hugo on :1313, baseURL set to :1314
```

```bash
cd astro && yarn dev:proxied   # Astro on :4321, HMR through :1314
```

```bash
caddy run # Proxy on :1314
```

Then visit **http://localhost:1314** to view the blended site.

## Open a pull request

For code changes in this folder, use the Astro PR template at [.github/PULL_REQUEST_TEMPLATE/astro.md][7]. GitHub doesn't show a template picker for PRs. To use the template, do one of these:

- Add `?template=astro.md` to the URL of the PR creation page. For example: `https://github.com/DataDog/documentation/compare/master...<your-branch>?template=astro.md`
- Run `gh pr create --template astro.md`.

[1]: ../hugo
[2]: .nvmrc
[3]: http://localhost:4321/dd_e2e/
[4]: http://localhost:4322/dd_e2e/
[5]: ../Caddyfile
[6]: https://caddyserver.com/docs/install
[7]: ../.github/PULL_REQUEST_TEMPLATE/astro.md
