import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

// The SEO carry-over from docs/architecture.md §7, checked in dist/ after
// `npm run build`. The old site had all of this working; none of it may
// regress on the swap.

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
  'labs/index.html',
  'labs/fund-of-one/index.html',
  '404.html',
]

describe('every page', () => {
  test.each(pages)('%s has a description and a canonical url', (page) => {
    const html = read(page)
    expect(html).toMatch(/<meta name="description" content="[^"]+"/)
    expect(html).toMatch(/<link rel="canonical" href="https:\/\/mayankd\.me[^"]*"/)
  })

  test.each(pages)('%s carries the person structured data', (page) => {
    const html = read(page)
    expect(html).toContain('application/ld+json')
    expect(html).toContain('"jobTitle":"Robotics Perception Engineer"')
    expect(html).toContain('https://contoro.com/')
    expect(html).toContain('msdeshpande04')
  })
})

describe('the homepage', () => {
  const html = read('index.html')

  test('canonical is the bare domain', () => {
    expect(html).toContain('<link rel="canonical" href="https://mayankd.me/"')
  })

  test('keeps the search console verification', () => {
    expect(html).toMatch(/<meta name="google-site-verification" content="[A-Za-z0-9_-]+"/)
  })

  test('has a social card image on the domain', () => {
    expect(html).toContain('<meta property="og:image" content="https://mayankd.me/og.png"')
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image"')
  })

  test('declares the website in the structured data', () => {
    expect(html).toContain('"@type":"WebSite"')
  })

  test('has the analytics tag', () => {
    expect(html).toContain('googletagmanager.com/gtag/js')
  })
})

describe('a post', () => {
  const html = read('blog/multi-agent-rl-traffic-management/index.html')

  test('is an article with a published date', () => {
    expect(html).toContain('<meta property="og:type" content="article"')
    expect(html).toContain('<meta property="article:published_time" content="2024-10-15')
  })

  test('canonical matches the sitemap form, with a trailing slash', () => {
    expect(html).toContain(
      '<link rel="canonical" href="https://mayankd.me/blog/multi-agent-rl-traffic-management/"',
    )
  })
})

describe('crawl files', () => {
  test('sitemap exists, lists the post, and leaves out the redirects', () => {
    expect(existsSync(`${dist}/sitemap-index.xml`)).toBe(true)
    const sitemap = read('sitemap-0.xml')
    expect(sitemap).toContain('https://mayankd.me/blog/multi-agent-rl-traffic-management')
    expect(sitemap).not.toContain('pensieve')
    expect(sitemap).not.toContain('blog-tags')
  })

  test('robots.txt points at the sitemap', () => {
    expect(read('robots.txt')).toContain('https://mayankd.me/sitemap-index.xml')
  })

  test('llms.txt is generated from the content', () => {
    const text = read('llms.txt')
    expect(text).toContain('# Mayank Deshpande')
    expect(text).toContain('Multi-Agent RL Approach to Traffic Management')
    expect(text).toContain('Fund-of-One')
  })
})
