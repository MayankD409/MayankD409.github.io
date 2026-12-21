// /llms.txt: the site in plain text for language models, built from the same
// content as the pages so it can't drift from them. Follows llmstxt.org: an
// H1, a blockquote summary, then H2 sections of markdown links.
import type { APIRoute } from 'astro'
import { site } from '../site'
import { getJobs, getLabs, getPosts, getProjects } from '../lib/content'
import { formatRange, isoDate } from '../lib/dates'

// Only live labs make it here, and no heading at all while there are none.
function labSection(labs: Awaited<ReturnType<typeof getLabs>>): string[] {
  if (labs.length === 0) {
    return []
  }
  const lines = labs.map(
    (lab) => `- [${lab.data.title}](${site.url}/labs/${lab.id}/): ${lab.data.summary}`,
  )
  return ['## Labs', ...lines, '']
}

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
    `${site.role} at [${site.employer.name}](${site.employer.url}), ${site.location}.`,
    '',
    '## Experience',
    ...jobs.map(
      (job) =>
        `- [${job.data.title} at ${job.data.company}](${job.data.url}) (${formatRange(job.data.start, job.data.end)}): ${job.data.summary}`,
    ),
    '',
    ...labSection(labs),
    '## Writing',
    ...posts.map(
      (post) =>
        `- [${post.data.title}](${site.url}/blog/${post.id}/) (${isoDate(post.data.date)}): ${post.data.description}`,
    ),
    '',
    '## Projects',
    ...projects.map(
      (project) =>
        `- [${project.data.title}](${project.data.github ?? project.data.external ?? `${site.url}/archive/`}): ${project.data.summary}`,
    ),
    '',
    '## Links',
    ...site.socials.map((social) => `- [${social.name}](${social.url})`),
    `- [Resume](${site.url}${site.resume})`,
    `- Email: ${site.email}`,
  ]

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
