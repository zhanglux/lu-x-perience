# Playground

Small, standalone apps I build to show an idea: interview prototypes, take-home tasks and experiments.

Each app lives in its own folder and has its own dependencies. It can look like any product, and it can't break the portfolio site.

- List of apps: <https://zhanglux.github.io/lu-x-perience/playground/>
- Each app: `https://zhanglux.github.io/lu-x-perience/playground/<app>/`

## Apps

| App | What it is |
| --- | --- |
| [boltz-lab](boltz-lab/) | Boltz Lab: turning a 1,001-row ranked screen into a shortlist you can defend |

## Work on an app

```bash
cd playground/boltz-lab
npm install
npm run dev
```

Then open the address Vite prints, usually <http://localhost:5173>.

## Add an app

1. Copy `boltz-lab/` to a new folder, such as `playground/my-app/`. Leave out `node_modules/` and `dist/`.
2. In the new `package.json`, set `name` to the folder name. Set `title`, `description` and `status`. The list page shows these.
3. Rewrite `README.md`: the problem, what you changed and why, and screenshots.
4. Keep `base: './'` in `vite.config.ts`. It lets the app work at any address.

Any tool that builds to a `dist/` folder with `npm run build` works, not just Vite.

## Publish

From the repo root:

```bash
npm run build
```

This builds the site, then every app, into `docs/`. Commit `docs/` and push to `main`.

To rebuild one app only: `npm run build:playground -- boltz-lab`.

If an app fails to build, the script skips it and says so. The rest of the site still builds.

Vercel pull-request previews build the apps too, so you can check an app before you merge.

## Rules

- Apps are outside `src/`, so the design-token check doesn't cover them. An app shows another product's look, like the showcase pages.
- The list page at `/playground` is part of the main site, so it uses the site's tokens.
- App pages ask search engines not to index them. Share the link directly.
