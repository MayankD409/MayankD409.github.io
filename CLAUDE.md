# Working in this repo

Read `docs/architecture.md` before changing anything. It says where things live
and why, and section 10 has the code style rules. Those rules apply to comments
and docs as much as code.

Before a commit: `npm run check`, `npm run format:check`, `npm test`,
`npm run build`, `npm run test:build` and `npm run test:e2e` are green, and
`bash scripts/slop-check.sh` says clean.
Commits are small and conventional: `feat:`, `fix:`, `docs:`, `chore:`, `test:`.
