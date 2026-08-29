# mayankd.me

Personal site. Astro 7, fully static, served by GitHub Pages. Deploys from the
`dev` branch when someone presses the button in the Actions tab.

    npm ci           # install exactly what the lockfile says
    npm run dev      # http://localhost:4321
    npm run build    # writes dist/
    npm run check    # types and template errors

Where things live and why: `docs/architecture.md`. The plan behind the rebuild:
`docs/redesign-plan.html`. Labs live in their own repos; this one only knows
their URLs.

The site before the rebuild (Gatsby, adapted from Brittany Chiang's v4) is frozen
on the `legacy-gatsby` branch.
