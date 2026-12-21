// Tag URLs. The old site used lodash's kebabCase; for the tags we have, this
// gives the same answer, so every old /blog/tags/<tag> link keeps working.
export function tagSlug(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
