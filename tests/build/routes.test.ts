import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

// The parity check from docs/architecture.md §6, run against dist/ after
// `npm run build`: every URL the old site handed out still exists or
// redirects, and the files that keep the domain and search working are there.

const dist = 'dist'

function read(path: string): string {
  return readFileSync(`${dist}/${path}`, 'utf8')
}

const pages = [
  'index.html',
  'archive/index.html',
  'blog/index.html',
  'blog/multi-agent-rl-traffic-management/index.html',
  'blog/tags/ai/index.html',
  'blog/tags/machine-learning/index.html',
  'blog/tags/reinforcement-learning/index.html',
  'blog/tags/traffic-management/index.html',
  '404.html',
]

const files = [
  'CNAME',
  'resume.pdf',
  'robots.txt',
  'humans.txt',
  'favicon.ico',
  'favicon.png',
  'apple-touch-icon.png',
  'og.png',
]

const redirects = [
  'blog-tags/index.html',
  'pensieve/index.html',
  'pensieve/tags/index.html',
  'pensieve/tags/ai/index.html',
  'pensieve/tags/machine-learning/index.html',
  'pensieve/tags/reinforcement-learning/index.html',
  'pensieve/tags/traffic-management/index.html',
]

// Anchors the old homepage handed out. #jobs is the old name for #experience.
const anchors = ['about', 'jobs', 'experience', 'projects', 'publications', 'contact']

test('there is a build to check', () => {
  expect(existsSync(dist), 'run npm run build first').toBe(true)
})

describe('pages', () => {
  test.each(pages)('%s exists', (page) => {
    expect(existsSync(`${dist}/${page}`)).toBe(true)
  })

  test('every page has its own title', () => {
    const titles = pages.map((page) => read(page).match(/<title>(.*?)<\/title>/)?.[1])
    expect(titles.every(Boolean)).toBe(true)
    expect(new Set(titles).size).toBe(titles.length)
  })

  test.each(anchors)('the homepage still has #%s', (id) => {
    expect(read('index.html')).toContain(`id="${id}"`)
  })
})

// Nothing unfinished gets a page. A lab shows up once it's live, a post once
// it's out of draft.
const unfinished = [
  'labs/index.html',
  'labs/fund-of-one/index.html',
  'labs/sensor-lab/index.html',
  'labs/mini-unloader/index.html',
  'blog/why-depth-cameras-lie/index.html',
  'blog/how-the-sensor-lab-works/index.html',
]

describe('unfinished work', () => {
  test.each(unfinished)('%s is not built', (page) => {
    expect(existsSync(`${dist}/${page}`)).toBe(false)
  })

  test('the homepage has no labs section and no draft posts', () => {
    const home = read('index.html')
    expect(home).not.toContain('id="labs"')
    expect(home).not.toContain('Why depth cameras lie')
    expect(home).not.toContain('How the sensor lab works')
  })
})

describe('files', () => {
  test.each(files)('%s exists', (file) => {
    expect(existsSync(`${dist}/${file}`)).toBe(true)
  })

  test('CNAME keeps the domain', () => {
    expect(read('CNAME').trim()).toBe('mayankd.me')
  })
})

describe('redirects', () => {
  test.each(redirects)('%s sends people to /blog', (page) => {
    const html = read(page)
    expect(html).toMatch(/http-equiv="refresh"/)
    expect(html).toContain('/blog')
  })
})
