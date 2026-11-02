// The questions pages ask of the content, answered once here so every page
// sorts and filters the same way.
import { getCollection } from 'astro:content'
import { site } from '../site'
import { tagSlug } from './slugs'

// Newest first.
export async function getJobs() {
  const jobs = await getCollection('jobs')
  return jobs.toSorted((a, b) => b.data.start.getTime() - a.data.start.getTime())
}

// Newest first. This is the archive.
export async function getProjects() {
  const projects = await getCollection('projects')
  return projects.toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

// The four cards, in the order site.ts lists them.
export async function getFeaturedProjects() {
  const projects = await getCollection('projects')
  return site.featuredProjects.map((id) => {
    const project = projects.find((candidate) => candidate.id === id)
    if (!project) {
      throw new Error(
        `site.featuredProjects lists "${id}" but src/content/projects/${id}.md doesn't exist`,
      )
    }
    return project
  })
}

// The rows under the cards: on the homepage, not already a card.
export async function getHomeProjects() {
  const projects = await getProjects()
  return projects.filter(
    (project) => project.data.showOnHome && !site.featuredProjects.includes(project.id),
  )
}

// Newest first, drafts left out.
export async function getPosts() {
  const posts = await getCollection('posts', ({ data }) => !data.draft)
  return posts.toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime())
}

// Every tag across published posts, with a count and its URL slug.
export async function getTags() {
  const posts = await getPosts()
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  const tags = [...counts].map(([tag, count]) => ({ tag, slug: tagSlug(tag), count }))
  return tags.toSorted((a, b) => a.tag.localeCompare(b.tag))
}

// Live labs only, in the order the frontmatter says. Planned and building
// labs keep their files but don't show anywhere until a visitor can use them.
export async function getLabs() {
  const labs = await getCollection('labs', ({ data }) => data.status === 'live')
  return labs.toSorted((a, b) => a.data.order - b.data.order)
}
