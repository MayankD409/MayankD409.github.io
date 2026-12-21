#!/usr/bin/env bash
# Greps the code, comments, tests and docs for the tells of machine-written
# text, and fails if it finds any. This is the word list docs/architecture.md
# §10 points at; there is no second copy.
#
# Content under src/content is left out, except the jobs: their write-ups
# open on the homepage, so they get held to the same list.
set -u

words='leverage|leverages|leveraging|utilize|utilizes|utilizing|robust|seamless|seamlessly|comprehensive|ensure|ensures|ensuring|delve|delves|streamline|streamlines|elevate|empower|empowers|cutting-edge|state-of-the-art|journey|landscape|in order to|worth noting|note that|as you can see|simply|easily|additionally|furthermore|moreover'
patterns='^[[:space:]]*(//|/\*|#)[[:space:]]*[=#*-]{5,}|This (function|component|file|module|script|helper) |[Hh]andle edge case|TODO: add error handling'

# The plan and the spec in docs/ are Mayank's own writing and stay out of it.
paths=(src tests scripts src/content/jobs docs/architecture.md README.md CLAUDE.md)
include=(--include='*.ts' --include='*.tsx' --include='*.astro' --include='*.css' --include='*.md' --include='*.mjs' --include='*.sh' --include='*.yml')
skip=(--exclude-dir=content --exclude=slop-check.sh)

found=0

echo "words"
if grep -rniE "${include[@]}" "${skip[@]}" "\b($words)\b" "${paths[@]}"; then
  found=1
fi

echo "patterns"
if grep -rnE "${include[@]}" "${skip[@]}" "$patterns" "${paths[@]}"; then
  found=1
fi

if [ "$found" -eq 1 ]; then
  echo
  echo "Something above reads machine-written. Rewrite it."
  exit 1
fi

echo "clean"
