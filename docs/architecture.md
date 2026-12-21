# How the new site is put together

Companion to `redesign-plan.html` (the why and the phases) and `REDESIGN.md` (the
first spec). This one is about code: where things live, what talks to what, and the
rules that keep it that way. It should change whenever the code changes shape.

Written 2026-08-28, before the first line of Astro.

## 0. What moved since the plan was written

The plan says Astro 5. Astro 6 shipped in March and 7 in June. Nothing in the plan
depends on a version, but a few things follow from being on 7:

| | Plan said | Now |
|---|---|---|
| Astro | 5 | 7.2 |
| Node | 20 (`.nvmrc`) | 24. Astro 7 needs 22.12+, the deploy action defaults to 24, and it is what's on this laptop. |
| TypeScript | latest | 5.9. TS 7 exists but `astro check` only knows 5 and 6. |
| zod | 3 | 4, bundled with Astro as `astro/zod` |
| Markdown | remark | Astro's own pipeline. Fine for us; we have no remark plugins worth keeping. |
| Deploying | push to `dev` | A manual button. `dev` changed to that on Aug 14; `redesign` now carries the same workflow. |

Two Astro 7 defaults worth knowing because they bite silently: the compiler no
longer forgives unclosed tags, and it strips whitespace between inline elements
unless `compressHTML: true` is set. We set it. The flip side: a line break inside
a link is a space inside the link, underline and all, so links whose text sits
right before a comma are written on one line.

### December 2026: the look changed

The blue-black developer template (Geist, an accent colour, cards, chips, numbered
sections, a social rail, a point-cloud hero) is gone. It read like everyone else's
engineer site. The site now takes after product designers' sites: one 600px
column, Instrument Sans, two greys and no accent, and every section laid out as a
ledger, a grey label in the gutter and one line per thing. The four directions it
was picked from, and the eleven portfolios they came out of, are on the design
canvas: https://claude.ai/artifact/3pe8BiKoXjiFMQBgxh8AJt. The architecture below
didn't change shape; the components and the tokens did. The favicon is the
Memoji again, as on the Gatsby site, and gives a fist bump when a page opens.

## 1. The shape of the repo

```
.
├── .github/
│   ├── workflows/
│   │   ├── ci.yml              checks, tests, build on every push and PR
│   │   └── deploy.yml          the manual button. Builds dev, publishes to Pages.
│   └── dependabot.yml          monthly, grouped, so the lockfile never rots again
├── .nvmrc                      24
├── astro.config.ts
├── package.json / package-lock.json / tsconfig.json
├── vitest.config.ts / playwright.config.ts
├── brand/                      the Memoji, and profile pictures of it for other sites
│
├── public/                     copied to the site root untouched
│   ├── CNAME                   mayankd.me. The build has to emit this. Test checks it.
│   ├── resume.pdf              same path as before, linked from the header and palette
│   ├── og.png                  the share card; scripts/og.mjs renders it
│   ├── robots.txt, humans.txt
│   ├── favicon.ico, favicon.png, apple-touch-icon.png
│   │                           the Memoji; scripts/favicons.mjs renders all three
│   └── labs/                   gitignored. Lab bundles get unpacked here at build time.
│
├── src/
│   ├── site.ts                 one object: name, role, employer, email, socials,
│   │                           education, the paper, the palette's sections, the ids
│   ├── content.config.ts       the four collection schemas
│   ├── content/                markdown a human edits. No code.
│   │   ├── jobs/<company>/index.md + logo.png
│   │   ├── projects/*.md       + covers/
│   │   ├── posts/<slug>/index.md or .mdx   + images/
│   │   └── labs/*.md           the site-side card for each lab (see §3)
│   ├── assets/fonts/           Instrument Sans (and Geist Mono, for code), vendored
│   ├── styles/
│   │   ├── tokens.css          the only file allowed to contain a hex colour
│   │   ├── global.css          tailwind + tokens + base element styles
│   │   └── prose.css           long-form text: posts and lab writeups
│   ├── layouts/
│   │   ├── Base.astro          <html> to </html>: head, header, footer, palette
│   │   └── Post.astro          Base plus a header and a prose column
│   ├── components/             one folder per section of the page
│   │   ├── head/               Head.astro, JsonLd.astro, Analytics.astro
│   │   ├── nav/                Header.astro, Mark.astro, ThemeToggle.astro
│   │   ├── about/              Intro, Publications, Education, Elsewhere
│   │   ├── experience/         Work.astro, JobRow.astro
│   │   ├── projects/           Projects.astro, ProjectRow.astro (the hover preview)
│   │   ├── writing/            PostList.astro, PostRow.astro
│   │   ├── labs/               LabGrid.astro, LabEmbed.astro
│   │   ├── palette/            CommandPalette.tsx, palette.css   (the one React island)
│   │   ├── ui/                 Section, Row, PageHead, Preview: the ledger every page uses
│   │   └── Footer.astro
│   ├── lib/                    plain TypeScript with unit tests
│   │   ├── content.ts          getJobs(), getProjects(), getHomeProjects(),
│   │   │                       getPosts(), getTags(), getLabs()
│   │   ├── commands.ts         buildCommands(): everything the palette can do
│   │   ├── dates.ts            formatRange(), formatMonthYear(), formatLongDate(), isoDate()
│   │   ├── favicon-bump.ts     poseAt(), drawPose(), playFaviconBump(): the favicon's bump
│   │   ├── slugs.ts            tagSlug()
│   │   ├── seo.ts              pageTitle(), canonicalUrl(), personJsonLd(), websiteJsonLd()
│   │   └── theme.ts            the storage key, applyTheme(), currentTheme()
│   └── pages/                  one file per URL
│       ├── index.astro
│       ├── 404.astro
│       ├── archive.astro
│       ├── blog/index.astro, blog/[slug].astro, blog/tags/[tag].astro
│       ├── labs/[slug].astro     one page per live lab
│       └── llms.txt.ts
│
├── tests/
│   ├── unit/                   vitest, for src/lib
│   ├── content/                vitest, rules every entry has to pass
│   ├── build/                  vitest, reads dist/ after a build: routes, redirects, metas
│   ├── e2e/                    playwright: theme, palette, nav, motion, favicon, print, 360px, axe
│   └── setup/                  puts the synced content where vitest can see it
├── scripts/
│   ├── favicons.mjs            renders brand/memoji.png into the favicons and brand/'s
│   │                           profile pictures, the bump GIF among them
│   ├── og.mjs                  renders the share card from the mark, font and tokens
│   ├── serve-dist.mjs          serves dist/ the way GitHub Pages does, for the tests
│   ├── slop-check.sh           grep for words that have no business here
│   └── tokens.mjs              the light theme's colours, for og.mjs and favicons.mjs
└── docs/                       this folder
```

The Gatsby files (`src/`, `gatsby-*.js`, `static/`, `content/`, the two saved
`*.html` renders at the root) go away in the first commit. `legacy-gatsby` has all
of it if we ever need to look.

The property to protect: **every kind of change has exactly one place to make it.**
A new lab is one markdown file. A new post is one folder. A colour is one line in
`tokens.css`. A social link is one entry in `site.ts`. If a change ever needs two
places, that's a bug in this layout, not a fact of life.

## 2. Content is data

Astro's content collections turn a folder of markdown into typed objects. The
schema in `content.config.ts` is the contract: if a file doesn't match, the build
fails with the file name and the field. That is the whole point. The old site would
happily render a project with no tech list or a job with a broken date.

### The four collections

**jobs** — one folder per employer.

```yaml
company: Contoro Robotics
title: Robotics Perception Engineer
location: Austin, TX
url: https://contoro.com/
start: 2025-07-01
end:                      # missing means "now"
role: perception engineer # how the homepage line says it
logo: ./logo.png          # sits next to index.md, validated to exist
summary: Sole perception engineer for a fleet of autonomous robots ...
stack: [PyTorch, Detectron2, Point Clouds, Calibration, TensorRT, C++, ROS]
```

The body is a short list of points, in site voice; the summary is the role in
more technical terms, for llms.txt. On the homepage each job is a `<details>`:
closed, it's one line, the logo, "Contoro Robotics, perception engineer" and the
years; click it and the body opens underneath. No JavaScript involved.
`start`/`end` replace the old `date` + `range: 'July 2025 - Present'` pair, so
the "2025 – now" label is derived and can't drift from the sort order.

**projects** — one file per project. This replaces both `featured/` and
`projects/`, which held the same eight projects twice with `showInProjects: false`
as the dedupe. One collection, one file each.

```yaml
title: Structure from Motion
blurb: the classic pipeline, from scratch    # after the title on the homepage
summary: The classic pipeline, written from scratch ...   # one sentence, site voice
date: 2024-03-15
tech: [Python, OpenCV, Open3D]
github: https://github.com/MayankD409/Structure-From-Motion
external:                 # optional
unpublished: false        # true for work with no public code; then no link is fine
madeAt: UMD               # optional
showOnHome: true          # false keeps it archive-only
cover: ./covers/sfm.png   # optional, validated to exist
```

The homepage shows the `showOnHome` projects newest first, one line each:
"Structure from Motion, the classic pipeline, from scratch", and the year. The
schema refuses a homepage project without a blurb, and a title and blurb that
together run past one line (62 characters). A project needs a link unless it says
`unpublished: true`, which is how the two resume-only projects get in honestly.
The cover isn't on the page until you hover the row on a wide screen; then it
floats in the margin at its own shape, never cropped, since half the covers are
figures with text in them.

**posts** — one folder per post, `index.md` or `index.mdx`, images alongside. The
URL is `/blog/<folder name>`, full stop. The old frontmatter carried a `slug` field
that had to agree with the folder name; now there is nothing to agree.

```yaml
title: Multi-Agent RL Approach to Traffic Management
description: ...
date: 2024-10-15
tags: [Reinforcement Learning, Traffic Management]
draft: false
```

**labs** — see the next section.

### The port

The content migration is a one-time job, done by hand and reviewed as a diff:
dates normalised to ISO, the eight featured files folded into their project files,
`summary` and `stack` written for every job, `summary` written for every project.
Template leftovers get fixed on the way (a project that says it was made at
"Upstatement" and links to devoted.com — that's the Two_Pendulum_Crane repo).

Summaries have to be in site voice. I'll draft them; you'll read every one before
they ship, because the rule in the plan is that anything that reads
machine-written gets rewritten.

## 3. Labs: the contract with other repos

This is the part that has to scale. The site should never contain lab code, and a
lab should never need to know how the site is built.

```
   lab repo (fund-of-one)                       site repo
   ┌──────────────────────┐                     ┌──────────────────────────┐
   │ agent, cron, secrets │  raw JSON over HTTPS │ labs/fund-of-one.md      │
   │ writes state.json    │ ──────────────────▶ │   embed: { kind: data,   │
   │ to the repo          │   (fetched by the   │            url: ... }    │
   └──────────────────────┘    visitor's browser)│ FundDashboard island     │
                                                 │   zod-parses the JSON    │
   lab repo (sensor-lab)                         │                          │
   ┌──────────────────────┐  release asset       │ labs/sensor-lab.md       │
   │ Vite + three.js app  │ ──────────────────▶ │   embed: { kind: bundle, │
   │ builds to dist/      │   (downloaded at     │     release: v0.3.0 }    │
   │ tags a release       │    site build time)  │ <iframe src=/labs/…/app> │
   └──────────────────────┘                     └──────────────────────────┘
```

Each lab is one markdown file on the site side. The site owns the card: title,
summary, status, stack, in site voice. The lab owns the thing itself.

```yaml
title: Fund-of-One
summary: An autonomous paper-trading fund that writes a memo for every trade.
status: building          # planned | building | live — never rounds up
stack: [GitHub Actions, Alpaca paper, LLM agent]
repo: https://github.com/MayankD409/fund-of-one
order: 1
embed:
  kind: data
  url: https://raw.githubusercontent.com/MayankD409/fund-of-one/main/public/state.json
```

`embed.kind` is a discriminated union and decides how the lab page renders:

| kind | What the lab publishes | What the site does | When it's fetched |
|---|---|---|---|
| `none` | nothing yet | writeup + "coming" | — |
| `data` | a JSON file at a public URL | an island fetches it, parses it with zod, renders a dashboard | in the visitor's browser, every visit |
| `bundle` | a built static app as a GitHub release asset | a script downloads and unpacks it into `public/labs/<slug>/app/` before `astro build`; the page iframes it | at site build time |
| `link` | a whole site somewhere else | a card that links out | — |

Rules that make this hold up:

- **The site only knows URLs and JSON shapes.** It never imports from a lab repo,
  never shares a package, never builds one. The "API" between them is a URL.
- **Data labs are validated at the boundary.** The JSON is external input; the
  island runs it through a zod schema before touching it. Wrong shape means the
  dashboard shows "data is unavailable right now" and the rest of the page is
  fine. Never a blank page, never a stack trace.
- **Bundle labs are pinned to a release tag**, not `main`. A site build is
  reproducible; updating a lab is a one-line bump in its markdown. Same idea as the
  lockfile.
- **Bundles run in an iframe**, same origin, under `/labs/<slug>/app/`. The lab
  gets its own document: its three.js, its CSS, its bundle size, its crashes stay
  inside the frame. The shell passes theme with `?theme=dark` and offers
  "open full screen". If a lab ever needs to be inline, that is a new `kind`, not a
  change to this one.
- **The site holds no secrets and calls no paid API.** Alpaca, LLM keys and so on
  are Actions secrets in the lab repos. If a lab ever needs a real server (a
  Cloudflare Worker, say), the lab repo deploys it and the site's `url` points at it.
  Nothing on the site side changes.

For a `data` lab the site does need one bespoke piece: the dashboard component
that knows what the fund's JSON means. Those live in `components/labs/` and get
a static import and a branch on `lab.id` in `LabEmbed.astro` (Astro can only
hydrate a component it imported by name). A `data` lab with no branch fails the
build with a message saying so.

Phase 1 ships the schema, the page, and the `none` and `link` paths. The `data`
island comes with the fund (Phase 2) and the bundle-fetch script with sensor-lab
(Phase 3), because writing a downloader with nothing to download is how you get
untested code.

Only `live` labs show anywhere. `getLabs()` filters on status, so a planned or
building lab keeps its markdown file but gets no page, no homepage card, no
palette entry and no line in llms.txt. With none live (November 2026), the
homepage has no Labs section at all. When the first one goes live, three things
come back by hand: the `Labs` entry in `site.nav`, the hero's second button, and
an index page if one card on the homepage stops being enough. The section numbers
on the homepage shift by one at that point too.

## 4. Styling and theming

Tailwind v4, but used in a specific way. The raw values are plain CSS variables in
`tokens.css`, light on `:root`, dark under `[data-theme="dark"]`. There are only
two colours that carry meaning, the text and the grey; the rest are the page, a
hairline, a link underline, a raised card and its shadow. No accent at all. Then:

```css
@theme inline {
  --color-*: initial;             /* kill Tailwind's palette; only ours exists */
  --color-bg: var(--bg);
  --color-fg: var(--fg);
  --color-muted: var(--muted);
  --color-line: var(--line);
  --color-card: var(--card);
  --font-sans: var(--font-instrument-sans);
  --font-mono: var(--font-geist-mono);
}
```

`inline` matters: it makes `bg-card` compile to `background: var(--card)`, which is
resolved where it's used, so flipping `data-theme` on `<html>` re-themes everything
with no `dark:` prefixes anywhere. And `--color-*: initial` means `text-red-500`
doesn't exist, and neither does an accent: "no accent" is enforced by the
compiler, not by review.

Theme selection is the inline script from the scaffold, in `<head>`, before paint:
read `localStorage`, else system preference, else light. Stored as `data-theme`.

Hierarchy is grey, not size or weight. Nearly everything is 14.5px; the intro and
page titles are 20px; posts read at 16px. The intro is two-tone, grey with the
words that matter in the text colour (an `em` that isn't italic), which does what
bold keywords used to without shouting.

The readability rule, because utility strings get long fast: **layout in
utilities, looks in classes.** `class="flex items-center gap-3"` is fine. A card's
appearance is `.card { }` in the component's `<style>` block, using the tokens.
If a class attribute needs a line break, it wanted to be a named class.

Type: Instrument Sans for everything, Geist Mono for code in posts. Vendored as
variable woff2 files (OFL, licences alongside) and served through Astro's fonts
API (`fontProviders.local`), which handles preload and `font-display: swap`.
Vendored rather than fetched at build time so a CI run never depends on a font
CDN being up.

Motion: the blocks of a page fade up in order on first load (the `rise` utility,
each block's place in the queue in `--i`), the mark's points crawl along the box
while you point at the name, and the favicon, the Memoji, gives a fist bump when
a page opens. The first two are CSS; the bump needs a script (§5). All three are
off under reduced motion. The browser tests run with motion off, so a row still
sliding up can't slip out from under a click; `motion.spec.ts` checks the fade
and `favicon.spec.ts` the bump.

Contrast: `@axe-core/playwright` runs on every page in CI and fails the build on a
pair under 4.5:1. The old site's chronic disease, now a failing test.

## 5. What runs in the browser

Astro ships no JavaScript unless a component asks. Here is everything that asks:

| Piece | How it runs | Why not more |
|---|---|---|
| Theme: pre-paint + toggle | inline script in head; ten lines in `ThemeToggle.astro` | has to run before first paint; nothing to share |
| Copy email | `<script>` in Elsewhere | without it, the address is a plain mailto |
| Palette button | five lines in Header; works even before the island loads | |
| Printing | `beforeprint`/`afterprint` in Work.astro open every job, then put them back | CSS does it alone where `::details-content` works |
| Favicon bump | `<script>` in Head: 32 frames drawn on a canvas and swapped into the icon links, then the files go back | no browser animates a favicon by itself |
| Command palette | **React island**, `cmdk`, `client:idle` | the one place a library earns its keep |
| Lab embeds | iframe, or a React island per data lab, `client:visible` | Phase 2+ |

And what looks like it runs but doesn't: jobs open with `<details>`, the project
and post previews (Preview.astro) are `:hover` and `:focus-within`, the fade-in
and the scanning mark are CSS animations. None of it needs a script.

Printed or saved as a PDF, the homepage is a résumé: a contact line under the
name, every job open, the buttons gone, black on white whatever the theme. The
rules live in `@media print` blocks next to what they change, and the colours
in tokens.css like every other colour.

The old table had more rows. The point cloud, the active-section highlight, the
card spotlight and "show all projects" went with the old look.

React only loads for the palette. Homepage budget is under 100 KB hydrated; it's
React and cmdk plus a few hundred bytes of inline scripts, now that the point
cloud is gone, and the favicon's bump: 1.6 KB inline, under 1 KB gzipped. Three.js never appears outside a lab iframe.

Deferred, on purpose: `<ClientRouter />` (view transitions) and the Motion library.
Both are in the plan's stack table and both cost more than they give in Phase 1.
View transitions make every `<script>` need a page-load listener, for a site that
is mostly one page. Motion is for animating React islands, of which there is one
and it's a search box. The trigger to add them: a lab page that needs state to
survive navigation, or an island that needs choreographed motion.

## 6. Pages and routes

Every URL the old site served either still exists or redirects. `tests/build`
reads `dist/` and checks this list; the swap does not happen with a red test.

| URL | Now | Note |
|---|---|---|
| `/` | `pages/index.astro` | anchors `#about #experience #jobs #projects #writing #publications #education #contact` (`#labs` once a lab is live); `#jobs` stays as an alias |
| `/archive` | `pages/archive.astro` | every project, table |
| `/blog` | `pages/blog/index.astro` | |
| `/blog/<slug>` | `pages/blog/[slug].astro` | slug = folder name, unchanged |
| `/blog/tags/<tag>` | `pages/blog/tags/[tag].astro` | same kebab-case as before |
| `/blog-tags` | redirect → `/blog` | |
| `/pensieve`, `/pensieve/tags`, `/pensieve/tags/<4 tags>` | redirect → `/blog` | six static redirects in `astro.config`; the full list is known from the old build |
| `/labs/<slug>` | new, live labs only | none yet |
| `/resume.pdf` | `public/` | same path |
| `/sitemap-index.xml` | `@astrojs/sitemap` | the old one was at `/sitemap/sitemap-index.xml`; robots.txt gets the new path |
| `/llms.txt` | `pages/llms.txt.ts` | generated from content |
| `/404` | `pages/404.astro` | GitHub Pages serves `404.html` |

Static redirects on GitHub Pages are HTML pages with a meta refresh and a canonical
link. Good enough for six dead URLs.

## 7. SEO carry-over

Everything `head.js` and `gatsby-config.js` did, and where it goes:

| Item | Where |
|---|---|
| title template, description, keywords, author | `Head.astro`, values from `site.ts` |
| canonical, og:*, twitter:* | `Head.astro` from `Astro.url` |
| JSON-LD Person (job title, Contoro, alumniOf, sameAs) | `JsonLd.astro`, data from `lib/seo.ts` |
| `google-site-verification` | `Head.astro` |
| GA4 tag, with the DNT respect the plugin had | `Analytics.astro`, id from `site.ts` |
| sitemap | `@astrojs/sitemap` |
| robots.txt, humans.txt, CNAME, og.png | `public/` |
| llms.txt | new, generated |
| 404 | `pages/404.astro` |

The `.htaccess` file goes: GitHub Pages isn't Apache and never read it.
`schema.json` and `social-profiles.json` in `static/` aren't linked from anywhere
I can find; they go too unless you know otherwise. og.png stays the old image for
now — regenerating it is an open question in the plan.

## 8. CI and deploying

`ci.yml` runs on every push and pull request: install from the lockfile, `astro
check`, unit and content tests, build, tests against `dist/`, then Playwright
(with axe) against `scripts/serve-dist.mjs`, a forty-line static server that
serves `dist/` the way GitHub Pages does (directory index pages, a real 404).
The built `dist/` is uploaded as an artifact so you can download and look at any
branch's build.

`deploy.yml` keeps the shape `dev` has now: manual button, checks out `dev`,
builds, uploads a Pages artifact, deploys. The only change is `./public` becoming
`./dist` and the Gatsby-specific `--legacy-peer-deps` going away. Nobody presses
the button from `redesign`; the swap is the merge into `dev`, then the button.

Node from `.nvmrc`, `npm ci` from the lockfile, both committed on day one. The old
site broke after fifteen months of floating dependencies; Dependabot opens one
grouped PR a month so the lockfile moves on purpose instead of by surprise.

## 9. Tests

A static site doesn't need mocks and fixtures. It needs four kinds of checks:

1. **Unit** (`tests/unit`, vitest): `lib/*`. Date formatting, slugs, the sort and
   filter logic behind each section. Written before the code, as usual.
2. **Content rules** (`tests/content`, vitest, real content via `astro:content`):
   every project has a summary under 160 characters and a link; every job has a
   stack; exactly one job is current; the four featured projects exist; palette
   labels are unique. This is where the old site's "invisible text" class of bug
   gets caught at commit time instead of in production.
3. **Build output** (`tests/build`, vitest after `astro build`): every URL in §6
   exists in `dist/` or is a redirect page; `dist/CNAME` says `mayankd.me`;
   `index.html` has the JSON-LD and the verification meta; every page has a
   distinct `<title>`. This is the plan's "parity QA" as a test that runs on every
   push. Written before the pages exist, so it's red until they do.
4. **Browser** (`tests/e2e`, playwright, on a desktop and a phone profile, motion
   off): the theme follows the OS on first visit and the toggle's choice
   survives a reload; ⌘K opens the palette, typing filters, Enter navigates,
   Escape closes; nothing overflows at 360 px; the skip link works; the old
   anchors land; axe passes on every page type in both themes; a job opens and
   closes; hovering a project on a wide screen shows its cover; the project list
   ends in a link to the archive; the page fades in and the favicon bumps, and
   neither happens under reduced motion.

Lighthouse stays out of CI, since performance scores wobble on shared runners.
The README has the command; on 2026-08-28 the homepage scored 96/100/100/100 on
mobile and 100/100/100/100 on desktop. Templates are covered by 3 and 4;
`src/lib` by 1 and 2.

## 10. How code is written here

The rules, so the review can point at a line:

- **Plain functions, named exports.** No classes unless a library hands you one.
- **Nothing clever.** No nested ternaries. A `for` loop over a `reduce`. Optional
  chaining at most one deep. If you have to squint, rewrite it.
- **Names say what the thing is.** `getJobs`, not `fetchSortedJobEntities`. No
  `Manager`, `Handler`, `Helper`, `Util`, `Service` in a name.
- **Types on exported functions, inferred inside.** No `any`. Outside data
  (frontmatter, fetched JSON) goes through zod first.
- **Comments explain why, never what.** If the code needs a comment to say what it
  does, fix the code. Casual is fine. No banners, no docblocks that restate the
  signature.
- **A line break between tags is a space.** Astro prints it, and Prettier adds
  them inside JSX. So link text goes in through `set:text`, and a link with its
  grey trailer goes in as an array, where a line break is code, not text. Then
  formatting can never put a space inside a link or before a comma.
- **Small files.** A component is one thing. Around 100 lines for a component,
  200 for a lib file; if it needs a scrollbar to read, split it.
- **Errors are handled where a visitor would notice.** Fetches in islands show a
  message. Build-time problems throw with the file name. Nothing is caught and
  ignored.
- **No colour outside `tokens.css`.** No magic numbers in components; a value used
  twice becomes a token or a constant in `site.ts`.
- **Copy is site voice.** Rhetorical questions and asides are fine. Resume voice
  and press-release voice are not.

The last pass before the swap is a slop hunt over code, comments, and docs.
`scripts/slop-check.sh` greps for the tells so it's mechanical, not a vibe
check; the word list lives in the script and nowhere else. It catches the
usual vocabulary, comment banners, docblocks that restate the signature, and
edge-case comments. The rest is a read-through: try/catch around code that
can't throw, a helper used once, a config object with one field, a barrel
`index.ts`, emoji anywhere, three-adjective lists, paragraphs that open with
a transition word.

## 11. Build order

Small commits on `redesign`, each one green in CI.

1. **Scaffold.** Astro 7, Tailwind, tokens, both themes rendering a bare page,
   fonts, CI. Gatsby deleted.
2. **Content.** Schemas, the port, content tests.
3. **Shell.** `Base.astro`, head, nav, theme, footer, rail. Hero and point cloud.
4. **Sections.** Experience, projects, writing, about. Labs once one is live.
5. **Palette.** The React island.
6. **Pages.** Blog, tags, archive, labs, 404, redirects.
7. **SEO.** Head metas, JSON-LD, analytics, sitemap, robots, llms.txt.
8. **QA.** Build tests green, e2e, axe, Lighthouse. Five-second test on a stranger.
9. **Slop pass.** Then a PR from `redesign` to `dev`. You press the button.
10. **The Index look** (December). New tokens and font, every component
    rewritten as a ledger, facts rechecked against the resume and git history,
    a second slop pass. Then the PR.

The four-weekend cap from the plan still applies. If it hits, ship what's green.

## 12. Calls I made that you can overrule

Each is a default, not a law. Say the word and it changes.

1. Astro 7 / Node 24 / TypeScript 5.9 — forced by what's on npm.
2. One `projects` collection instead of `featured` + `projects`.
3. ~~The featured four are a list in `site.ts`.~~ Gone with the old look: the
   homepage lists the `showOnHome` projects, newest first, one line each.
4. Jobs get `summary` + `stack` + `logo`; the body opens under the row on click.
   All four jobs render, including Codelattice, which the scaffold left out.
5. Content moves to `src/content/`, the Astro convention.
6. Fonts vendored, not fetched at build.
7. Tailwind's default palette disabled so only tokens exist.
8. Deferred: view transitions, Motion, shadcn, the bundle downloader. og.png
   got regenerated in December, by `scripts/og.mjs`.
9. Palette in React with cmdk, per the plan, even though the scaffold's vanilla
   version works. It also sets up React for the fund dashboard later.
10. GA stays, DNT respected. The manual deploy button stays.
11. `.htaccess`, `schema.json`, `social-profiles.json` dropped.
12. Template leftovers in project files fixed during the port.
