# AGENTS.md

Guidance for coding agents working in this repository.

Read `README.md` first: commands (incl. running a single spec), project structure, i18n pattern, styling and CI are documented there. This file only holds rules for agents.

## Rules

- **Text:** never hardcode user-visible text. Edit both `src/assets/strings/en/` and `de/` with matching keys, and wire new components via the static JSON imports + `localizedText()`. Do not introduce an i18n framework.
- **State:** `SettingsStore` is the single source of truth for the language. Mutate it only through `setLanguage`/`toggleLanguage`; never write the `language` `localStorage` key directly.
- **Layout:** there are no routes. New sections are added to `app.component.html`. A new section that belongs in the navigation also needs its id in the toolbar's section list.
- **Styling:** use Tailwind utilities and the CSS custom properties in `:root` of `src/styles.css`. Add new colors as tokens there; there is only the dark theme, so no `.dark` tokens. There is no `tailwind.config.js`.
- **Before finishing:** run the same checks as CI: `npm run lint`, `npm test -- --watch=false --browsers=ChromeHeadless`, `npm run build`.
- **Deploy:** a push to `main` does not update https://oualid.dev. After pushing, run `hosting/deploy.sh` on the PC or the laptop, from a clean and current `main` (the script checks that). It builds locally, uploads over SSH as `web@oualid.dev` and checks the live page; done means it prints `deploy: ok`. If SSH is refused, the key is locked or not known to the server: ask Oualid, do not change anything on the server. Never build on the server. Address, headers and caching belong to the Caddy in the repo `my-obs`, folder `Darko Website/hosting/edge`, not to this repo.
- **Version:** bump the version in every commit, using semver `MAJOR.MINOR.PATCH`: `feat:` commits raise MINOR (reset PATCH), all other commit types raise PATCH; MAJOR only when Oualid asks. Run `npm version <x.y.z> --no-git-tag-version` (updates `package.json` and `package-lock.json`) and set the same value in `appVersion` in `src/assets/strings/config/config.json` (shown in the footer).
