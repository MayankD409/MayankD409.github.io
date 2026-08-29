# Learning log

The running checklist for the rebuild. An item gets ticked when you've explained
it back in your own words, not when I've explained it to you. If a tick is
missing, we haven't moved on.

Stage boundaries match the checkpoints in `architecture.md` §11.

## Stage 1 — architecture (2026-08-28, before any code)

### The problem

- [ ] Why the Gatsby site is replaced instead of patched. Three reasons, and which
      one actually matters for the labs.
- [ ] Why "Astro 5" in the plan is Astro 7 now, and the three things that forces
      (Node, TypeScript, zod).
- [ ] Why the old content can't be copied over as-is: dates in three formats, the
      same eight projects in two folders, a `slug` field that duplicates the
      folder name.
- [ ] Why `dev` switched to a manual deploy button on Aug 14, and what that means
      for the swap at the end of Phase 1.

### The solution

- [ ] What a content collection is, and why the zod schema is "the contract".
- [ ] Why one `projects` collection replaces `featured/` + `projects/`.
- [ ] Why the featured four are a list in `site.ts` and not a number in each file.
- [x] The lab contract: the two kinds that matter (`data`, `bundle`), what crosses
      the boundary between a lab repo and the site, and what never does.
      *(Quiz, 2026-08-28: "a URL, and a JSON shape". Right.)*
- [ ] Why a data lab's JSON goes through zod in the browser, and what the visitor
      sees when it fails.
- [ ] Why a bundle lab is pinned to a release tag. (Same reason as the lockfile.)
- [ ] Why bundles run in an iframe rather than mounting into the page.
- [ ] Where secrets live, and why the site never talks to a paid API.
- [ ] Tokens: what `@theme inline` does that `@theme` doesn't, and what
      `--color-*: initial` buys us.
      *(Quiz, 2026-08-28: answered "it disables the default palette". That's the
      `--color-*: initial` line. `inline` is about where the variable resolves:
      `bg-card` becomes `background: var(--card)` and follows `data-theme`.
      Re-check at the next checkpoint, with `dist/_astro/*.css` open.)*
- [ ] Which pieces of the page ship JavaScript, and why React only loads for the
      palette.
- [ ] Why view transitions and Motion are deferred, and what would bring them back.
- [ ] The four kinds of tests, and why the build-output test *is* the parity check.

### The impact

- [ ] What adding a lab costs after this. (One file. Why one?)
- [ ] What happens if the fund's JSON changes shape without telling the site.
- [ ] What the swap into `dev` touches, and the three things most likely to go
      wrong (CNAME, the sitemap path in robots.txt, the resume path).

## Stage 2 — scaffold and content

### Scaffold (done 2026-08-28)

- [ ] What `npm ci` guarantees that `npm install` doesn't, and why the lockfile
      is committed from the first commit.
- [ ] What the pre-paint theme script does, why it has to be inline, and how
      `define:vars` gets `THEME_KEY` into it without a second copy of the string.
- [ ] Why the fonts are vendored in `src/assets/fonts` and not fetched at build
      time, and what Astro generates from them (look at the `<style>` in
      `dist/index.html`).
- [ ] Why `compressHTML: true` is set, and what the Astro 7 default would do to
      "<b>cameras</b> and <b>LiDAR</b>".
- [ ] Why the favicon had to change, and why the old one was never yours.
- [ ] What the CI workflow checks on every push, and why the built site is kept
      as an artifact.
- [ ] Why `--faint` will fail the contrast test when axe arrives (3.3:1 on dark),
      and why that's left for the test to catch rather than fixed quietly now.

### Content

Filled in when we get there.

## Stage 3 — components and the JavaScript policy

Filled in when we get there.

## Stage 4 — parity and quality gates

Filled in when we get there.
