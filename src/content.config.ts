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
      // The company's mark, sitting next to index.md.
      logo: image(),
      // How the homepage row says it: "Contoro Robotics, perception engineer".
      role: z.string().max(40),
      // The role in technical terms, for llms.txt and anything that wants a
      // one-paragraph version. The body, a list of points, is what opens
      // under the row on the homepage.
      summary: z.string().max(320),
      stack: z.array(z.string()).min(1),
    }),
})

// The homepage gives each project one line: "Title, blurb" next to the year.
// At the column's width that's about 62 characters before it wraps.
const HOME_LINE = 62

function homeLine(project: { title: string; blurb?: string }): number {
  return project.blurb ? `${project.title}, ${project.blurb}`.length : project.title.length
}

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        // Short enough to sit on one line of the homepage list.
        title: z.string().max(36),
        // The few words after the title on the homepage: "Humanoid gait,
        // walking learned from motion capture".
        blurb: z.string().max(48).optional(),
        summary: z.string().max(160),
        date: z.coerce.date(),
        tech: z.array(z.string()).min(1),
        github: z.url().optional(),
        external: z.url().optional(),
        // Work with no public code, like the projects only the resume has.
        // Saying so out loud is what lets a project go without a link.
        unpublished: z.boolean().default(false),
        madeAt: z.string().optional(),
        // false keeps a project off the homepage list. The archive shows everything.
        showOnHome: z.boolean().default(true),
        // Shown on hover on the homepage, at its own shape, never cropped.
        cover: image().optional(),
      })
      .refine((project) => project.unpublished || project.github || project.external, {
        error: 'a project needs a github or external link, or unpublished: true',
      })
      .refine((project) => !project.showOnHome || project.blurb, {
        error: 'a project on the homepage needs a blurb',
      })
      .refine((project) => homeLine(project) <= HOME_LINE, {
        error: `title and blurb together run past one homepage line (${HOME_LINE} characters)`,
      }),
})

const posts = defineCollection({
  loader: glob({ pattern: '*/index.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(200),
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      // The figure that floats beside the post's line in lists, like a
      // project's cover. Usually one of the post's own images.
      cover: image().optional(),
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
