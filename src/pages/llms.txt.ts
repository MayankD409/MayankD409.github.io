// /llms.txt: the site in plain text for language models, built from the same
// content as the pages so it can't drift from them.
import type { APIRoute } from 'astro'
import { site } from '../site'
import { getJobs, getLabs, getPosts, getProjects } from '../lib/content'
import { formatRange, isoDate } from '../lib/dates'

export const GET: APIRoute = async () => {
  const jobs = await getJobs()
  const labs = await getLabs()
  const posts = await getPosts()
  const projects = await getProjects()

  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.role} at ${site.employer.name}, ${site.location}. Site: ${site.url}`,
    '',
    '## Experience',
    ...jobs.map(
      (job) =>
        `- ${job.data.title} at ${job.data.company} (${formatRange(job.data.start, job.data.end)}): ${job.data.summary}`,
    ),
    '',
    '## Labs',
    ...labs.map(
      (lab) =>
        `- ${lab.data.title} (${lab.data.status}): ${lab.data.summary} ${site.url}/labs/${lab.id}`,
    ),
    '',
    '## Writing',
    ...posts.map(
      (post) => `- ${post.data.title} (${isoDate(post.data.date)}): ${site.url}/blog/${post.id}`,
    ),
    '',
    '## Projects',
    ...projects.map(
      (project) =>
        `- ${project.data.title}: ${project.data.summary} ${project.data.github ?? project.data.external ?? ''}`,
    ),
    '',
    '## Links',
    ...site.socials.map((social) => `- ${social.name}: ${social.url}`),
    `- Resume: ${site.url}${site.resume}`,
    `- Email: ${site.email}`,
  ]

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
