# mayankd.me

Personal site. Astro 7, fully static, served by GitHub Pages. Deploys from the
`dev` branch when someone presses the button in the Actions tab.

    npm ci               # install exactly what the lockfile says
    npm run dev          # http://localhost:4321
    npm run build        # writes dist/
    npm run check        # types and template errors
    npm test             # unit tests and the content rules
    npm run test:build   # checks dist/ for every old URL, the metas, CNAME
    npm run test:e2e     # Playwright against the build, with axe on every page

Lighthouse isn't in CI (performance scores wobble on shared runners); run it
by hand against `npm run preview`:

    npx lighthouse http://localhost:4321/ --view                   # mobile
    npx lighthouse http://localhost:4321/ --preset=desktop --view  # desktop

Without Chrome installed, point `CHROME_PATH` at Playwright's Chromium first.
Numbers on 2026-12-20: mobile 93 / 100 / 100 / 100, desktop 100 / 100 / 100 / 100
(performance, accessibility, best practices, SEO). On mobile the gap is the
web font arriving over simulated slow 4G; the page itself does no work.

Where things live and why: `docs/architecture.md`. The plan behind the rebuild:
`docs/redesign-plan.html`. Labs live in their own repos; this one only knows
their URLs.

The site before the rebuild (Gatsby, adapted from Brittany Chiang's v4) is frozen
on the `legacy-gatsby` branch.
