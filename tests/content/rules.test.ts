import { getCollection } from 'astro:content'
import { describe, expect, test } from 'vitest'
import { buildCommands } from '../../src/lib/commands'

// Rules the schema can't say on its own, checked against the real content.
// A failure here names the file to fix.

const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/

describe('jobs', () => {
  test('exactly one job is current', async () => {
    const jobs = await getCollection('jobs')
    const current = jobs.filter((job) => !job.data.end).map((job) => job.id)
    expect(current).toEqual(['contoro-robotics'])
  })

  test('a job ends after it starts', async () => {
    const jobs = await getCollection('jobs')
    for (const job of jobs) {
      if (job.data.end) {
        expect(job.data.end.getTime(), job.id).toBeGreaterThan(job.data.start.getTime())
      }
    }
  })
})

describe('projects', () => {
  test('the homepage has projects on it, each with a blurb for its line', async () => {
    const projects = await getCollection('projects')
    const home = projects.filter((project) => project.data.showOnHome)
    expect(home.length).toBeGreaterThan(0)
    for (const project of home) {
      expect(project.data.blurb, project.id).toBeTruthy()
    }
  })

  test('a project links somewhere unless it says it has no public code', async () => {
    const projects = await getCollection('projects')
    for (const project of projects) {
      const { github, external, unpublished } = project.data
      expect(Boolean(github ?? external) || unpublished, project.id).toBe(true)
    }
  })

  test('a project with no public code has no link pretending otherwise', async () => {
    const projects = await getCollection('projects')
    for (const project of projects.filter((candidate) => candidate.data.unpublished)) {
      expect(project.data.github ?? project.data.external, project.id).toBeUndefined()
    }
  })

  test('ids are kebab-case, since they become URLs and list keys', async () => {
    const projects = await getCollection('projects')
    for (const project of projects) {
      expect(project.id).toMatch(kebab)
    }
  })

  test('github links point at the repo, not the .git clone url', async () => {
    const projects = await getCollection('projects')
    for (const project of projects) {
      expect(project.data.github ?? '', project.id).not.toMatch(/\.git$/)
    }
  })
})

describe('posts', () => {
  test('every post has at least one tag', async () => {
    const posts = await getCollection('posts')
    for (const post of posts) {
      expect(post.data.tags.length, post.id).toBeGreaterThan(0)
    }
  })

  test('ids are kebab-case, since they are the /blog/ URLs', async () => {
    const posts = await getCollection('posts')
    for (const post of posts) {
      expect(post.id).toMatch(kebab)
    }
  })
})

describe('copy', () => {
  // Markdown bodies come out with curly quotes on their own, but frontmatter is
  // printed as typed, so a straight apostrophe there shows on the page.
  test('frontmatter uses curly apostrophes, like the rest of the site', async () => {
    const [projects, jobs, posts, labs] = await Promise.all([
      getCollection('projects'),
      getCollection('jobs'),
      getCollection('posts'),
      getCollection('labs'),
    ])
    const copy = [
      ...projects.map(({ id, data }) => [
        id,
        data.title,
        data.blurb,
        data.summary,
        data.madeAt,
        ...data.tech,
      ]),
      ...jobs.map(({ id, data }) => [
        id,
        data.company,
        data.title,
        data.role,
        data.location,
        data.summary,
        ...data.stack,
      ]),
      ...posts.map(({ id, data }) => [id, data.title, data.description, ...data.tags]),
      ...labs.map(({ id, data }) => [id, data.title, data.summary, ...data.stack]),
    ]
    // Any straight apostrophe against a letter or digit: it's, robots', '90s.
    const straight = /[\p{L}\p{N}]'|'[\p{L}\p{N}]/u
    for (const [id, ...text] of copy) {
      expect(text.join(' '), id).not.toMatch(straight)
    }
  })
})

describe('labs', () => {
  test('orders are unique', async () => {
    const labs = await getCollection('labs')
    const orders = labs.map((lab) => lab.data.order)
    expect(new Set(orders).size).toBe(orders.length)
  })
})

describe('palette', () => {
  test('command labels are unique, since cmdk matches and selects by them', async () => {
    const commands = await buildCommands()
    const labels = commands.map((command) => command.label)
    const duplicates = labels.filter((label, index) => labels.indexOf(label) !== index)
    expect(duplicates).toEqual([])
  })
})
