// Everything the ⌘K palette can do, built once at build time from site.ts and
// the content. The palette is an accelerator: every command here is also
// reachable through a visible link somewhere on the site.
import { site } from '../site'
import { getLabs, getPosts, getProjects } from './content'
import { formatMonthYear } from './dates'

export type PaletteAction =
  | { kind: 'go'; href: string }
  | { kind: 'open'; url: string }
  | { kind: 'theme' }
  | { kind: 'copy'; text: string }

export interface PaletteCommand {
  group: string
  label: string
  hint?: string
  keywords?: string[]
  action: PaletteAction
}

function go(href: string): PaletteAction {
  return { kind: 'go', href }
}

function open(url: string): PaletteAction {
  return { kind: 'open', url }
}

export async function buildCommands(): Promise<PaletteCommand[]> {
  const posts = await getPosts()
  const labs = await getLabs()
  const projects = await getProjects()

  const sections = site.sections.map((link) => ({
    group: 'Sections',
    label: link.label,
    action: go(link.href),
  }))

  const pages = [
    { group: 'Pages', label: 'All posts', hint: '/blog', action: go('/blog') },
    { group: 'Pages', label: 'Project archive', hint: '/archive', action: go('/archive') },
  ]

  const actions = [
    { group: 'Actions', label: 'Open resume', hint: 'pdf', action: open(site.resume) },
    {
      group: 'Actions',
      label: 'Switch theme',
      hint: 'dark / light',
      action: { kind: 'theme' as const },
    },
    {
      group: 'Actions',
      label: 'Copy email',
      hint: site.email,
      action: { kind: 'copy' as const, text: site.email },
    },
  ]

  const writing = posts.map((post) => ({
    group: 'Writing',
    label: post.data.title,
    hint: formatMonthYear(post.data.date),
    keywords: post.data.tags,
    action: go(`/blog/${post.id}`),
  }))

  const labCommands = labs.map((lab) => ({
    group: 'Labs',
    label: lab.data.title,
    hint: lab.data.status,
    keywords: lab.data.stack,
    action: go(`/labs/${lab.id}`),
  }))

  const projectCommands = projects.map((project) => {
    const { title, tech, github, external } = project.data
    const href = external ?? github
    return {
      group: 'Projects',
      label: title,
      hint: external ? 'site' : github ? 'github' : 'archive',
      keywords: tech,
      // Work with no public code has nowhere to go but its line in the archive.
      action: href ? open(href) : go('/archive'),
    }
  })

  const socials = site.socials.map((social) => ({
    group: 'Socials',
    label: social.name,
    action: open(social.url),
  }))

  return [
    ...sections,
    ...pages,
    ...actions,
    ...writing,
    ...labCommands,
    ...projectCommands,
    ...socials,
  ]
}
