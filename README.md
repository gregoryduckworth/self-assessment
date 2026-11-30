# UK Self Assessment Calculator

A static Vite + React + TypeScript + Tailwind app for estimating UK Self Assessment tax.

## Local development

Requires Node 22.12+ (CI and Docker use Node 24).

```sh
npm install
npm run dev        # http://localhost:5173
```

Or with Docker:

```sh
docker compose up  # http://localhost:5173
```

## Build

```sh
npm run build      # type-checks and outputs to dist/
npm run preview    # serves dist/ at http://localhost:4173
```

By default the app is built to be served from `/`. To serve it from a subpath, set `BASE_PATH`:

```sh
BASE_PATH=/self-assessment/ npm run build
```

## Tests

```sh
npm test            # run once
npm run test:watch  # re-run on change
npm run lint        # oxlint, configured in .oxlintrc.json
```

The deploy workflow runs lint and the tests before building, so a lint error or failing test stops a
deploy.

## Tax rates

Each tax year's rates live in their own file in `src/data/rates/`, with a link to the GOV.UK source
at the top. To add a year:

1. Add it to `TaxYear` in `src/types/tax.ts`.
2. Copy the latest file in `src/data/rates/`, rename it, and update every figure against GOV.UK.
3. Register it in `src/data/rates/index.ts`.

The build fails if a year has no rates table, a table is missing a field, or a table is registered
under the wrong year. The tests catch figures that are well-typed but wrong, such as a rate entered as
`10.75` instead of `0.1075`.

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` builds the app with `BASE_PATH=/self-assessment/` and deploys it to
<https://gregoryduckworth.github.io/self-assessment/> on every push to `main`. You can also run it
manually from the Actions tab.

**One-time setup:** in the repository go to **Settings → Pages** and set **Source** to **GitHub Actions**.
