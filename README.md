# OualidOWebsite

Personal portfolio website that showcases my projects, career timeline and background as a single-page Angular app.

- **Live page:** https://oualid.dev

## Features

- **Single-page layout**: welcome intro, experience and education timelines, projects, tech stack and contact, composed directly in `AppComponent`.
- **Bilingual (EN/DE)**: every text lives in per-language JSON files and swaps live via a reactive signal, no page reload.
- **Dark only**: near-black page with glass surfaces. There is no light mode.
- **Signal-based state**: the language is held in an `@ngrx/signals` store, the single source of truth for the whole app.
- **Fully responsive**: built with Tailwind CSS utility classes and design tokens.

## Tech stack

| Area       | Choice                                                        |
| ---------- | ------------------------------------------------------------ |
| Framework  | [Angular](https://angular.dev/) 22 (standalone components, signals) |
| State      | [@ngrx/signals](https://ngrx.io/guide/signals) `signalStore` |
| Styling    | [Tailwind CSS](https://tailwindcss.com/) v4 (CSS-first config) |
| Font       | Mona Sans, self-hosted via `@fontsource-variable/mona-sans` (OFL) |
| Language   | TypeScript                                                   |
| Tests      | Karma + Jasmine (unit)                                       |
| Lint       | ESLint (angular-eslint)                                      |
| CI         | GitHub Actions                                               |
| Hosting    | Own server with Caddy, `hosting/deploy.sh`                   |

## Getting started

Requires Node.js (`^20.19`, `^22.12` or `^24`) and npm.

```bash
npm install       # install dependencies
npm start         # dev server at http://localhost:4200/
```

The application reloads automatically when you change any of the source files.

After cloning, run `git config core.hooksPath .githooks` once to enable the pre-push checks below.

### Pre-push hook

`.githooks/pre-push` runs on every push. There is no commit hook. It needs `npm ci` to have run once and a Chrome install for the Karma step. A missing `gitleaks` only prints a warning.

1. `gitleaks` over every commit the push sends that no remote has yet.
2. ESLint over the changed `.ts` and `.html` files (`ng lint` when the pushed range cannot be narrowed down).
3. `ngc` type check of the app and spec projects, when `src/` or the Angular/TypeScript config changed.
4. Headless Karma, without coverage, for the spec next to each changed file, or for the components that import a changed string file.

No build and no full test suite here: CI runs them. The checks run side by side at the lowest CPU and I/O priority.

## Scripts

| Command          | Description                                                        |
| ---------------- | ----------------------------------------------------------------- |
| `npm start`      | Dev server (`ng serve`) at http://localhost:4200/                 |
| `npm run build`  | Production build into `dist/oualid-o-website`                      |
| `npm run watch`  | Incremental development build in watch mode                       |
| `npm test`       | Unit tests via Karma / Jasmine                                    |
| `npm run lint`   | ESLint with the angular-eslint rules (flat config, `eslint.config.js`) |

Run a single spec file with `npx ng test --include src/app/service/localized-text.spec.ts` (headless, one run: add `--watch=false --browsers=ChromeHeadless`).

There is no end-to-end test setup.

## Project structure

```
src/app/
  components/   reusable UI (toolbar, bottom/footer, imprint, section-title, timeline-item, light-stage, rich-text, social-links)
  pages/        page-level views (welcome, timeline, projects, technologies, contact)
  service/      SettingsStore (language), localizedText() and timelineItems() helpers
  models/       typed data: interface/, object/
src/assets/
  strings/{en,de}/   per-language text JSON, mirrored filename per language
  strings/config/    app metadata (name, version, author, year)
  pics/              images
src/styles.css   Tailwind v4 entry + design tokens
hosting/deploy.sh  builds the site and puts it on the server
```

Tailwind v4 uses the CSS-first config in `src/styles.css` (no `tailwind.config.js`). Colors are CSS custom properties in `:root` of `src/styles.css`.

`app.routes.ts` defines no routes; `AppComponent` composes all sections as one page.

### Glass and light

`.glass` in `src/styles.css` draws the rim and the fill of a glass surface. `app-light-stage` draws the moving light in one WebGL canvas per section and refracts it at the edges of elements marked `data-glass` in the same section (max 4 per stage). The stage stops off screen, stands still with `prefers-reduced-motion` and falls back to a gradient without WebGL. The server's Content-Security-Policy forbids inline scripts and `data:` images, so use no `data:` URIs in CSS or templates.

### Content data

- `technology.json`: ratings such as `4/5` are not shown. Entries at `4/5` and higher are highlighted.
- Descriptions: `**words**` are shown bold, through `app-rich-text`. Keep it to the few words that matter.
- `timeline-items.json`: `confidential: true` shows a note below the technologies of that entry (or alone, if there are none).

## Adding or editing text (i18n)

There is no i18n framework. Text content lives in `src/assets/strings/{en,de}/<page>.json`, mirrored per language with matching filenames. A component:

1. Statically imports both language files (`import textEn from '.../en/x.json'`, `import textDe from '.../de/x.json'`).
2. Derives `text = localizedText(this.settingsStore.language, textEn, textDe)`, a `computed()` signal.
3. Reads `text()` in the template.

To add/change copy, edit **both** the `en` and `de` JSON files with matching keys.

## Deployment

The site runs on a rented server (Hetzner) under https://oualid.dev. Deploy from the PC or the laptop:

```bash
git pull
hosting/deploy.sh
```

The script builds here, because the server is too small for that, copies the finished files to `oualid-website/site` in the home folder of the user `web`, and checks that https://oualid.dev shows the new version. It refuses to run unless the checkout is clean and equal to `main` on GitHub, so neither machine can put an older version online. It needs an SSH key that the user `web` accepts.

There is no container for this site. The Caddy that holds the certificates of all addresses on the server serves the folder directly and sends `www.oualid.dev` to `oualid.dev`. The build does not inline critical CSS (`inlineCritical` in `angular.json`), because that needs an inline script, which the server's Content-Security-Policy forbids. The Caddy settings (address, headers, caching) are in the repo `my-obs`, folder `Darko Website/hosting/edge`.

GitHub Actions (`.github/workflows/ci.yml`) runs lint, headless unit tests (`--browsers=ChromeHeadlessNoSandbox`) and a production build on pull requests and `main`. It does not deploy to the server and has no access to it.

## Further help

To get more help on the Angular CLI use `ng help` or see the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli).
