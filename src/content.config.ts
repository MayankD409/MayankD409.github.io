// The four content collections and what a file in each has to look like. If a
// file doesn't match, the build fails and names the file and the field. That is
// the whole point: the old site would happily render a project with no tech
// list or a job with a broken date.
import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const jobs = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/jobs' }),
  schema: ({ image }) =>
    z.object({
      company: z.string(),
      title: z.string(),
      location: z.string(),
      url: z.url(),
      start: z.coerce.date(),
      // No end means "still there".
      end: z.coerce.date().optional(),
      // Sits next to index.md. Square marks look best; a wordmark gets fitted
      // into the same tile.
      logo: image(),
      // The headline you see before clicking: the role in technical terms.
      // The body, a list of points, is what opens underneath.
      summary: z.string().max(320),
      stack: z.array(z.string()).min(1),
    }),
})

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string().max(160),
      date: z.coerce.date(),
      tech: z.array(z.string()).min(1),
      github: z.url().optional(),
      external: z.url().optional(),
      madeAt: z.string().optional(),
      // false keeps a project off the homepage list. The archive shows everything.
      showOnHome: z.boolean().default(true),
      cover: image().optional(),
    }),
})

const posts = defineCollection({
  loader: glob({ pattern: '*/index.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
})

// How a lab shows up on its page. The site never imports lab code; it knows a
// URL and, for data labs, a JSON shape. See docs/architecture.md §3.
const embed = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('none') }),
  z.object({ kind: z.literal('link'), url: z.url() }),
  z.object({ kind: z.literal('data'), url: z.url() }),
  z.object({ kind: z.literal('bundle'), release: z.string(), asset: z.string() }),
])

const labs = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/labs' }),
  schema: z
    .object({
      title: z.string(),
      summary: z.string().max(200),
      // Never rounds up. Nothing is "live" before a visitor can use it.
      status: z.enum(['planned', 'building', 'live']),
      stack: z.array(z.string()).min(1),
      repo: z.url().optional(),
      order: z.number().int(),
      embed: embed.default({ kind: 'none' }),
    })
    .refine((lab) => lab.embed.kind !== 'bundle' || lab.repo, {
      error: 'a bundle lab needs a repo, since the release asset is downloaded from it',
    }),
})

export const collections = { jobs, projects, posts, labs }
