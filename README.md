# UK Self Assessment Calculator

A static Vite + React + TypeScript + Tailwind app for estimating UK Self Assessment tax.

## Local development

Requires Node 20+.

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

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` builds the app with `BASE_PATH=/self-assessment/` and deploys it to
<https://gregoryduckworth.github.io/self-assessment/> on every push to `main`. You can also run it
manually from the Actions tab.

**One-time setup:** in the repository go to **Settings → Pages** and set **Source** to **GitHub Actions**.
