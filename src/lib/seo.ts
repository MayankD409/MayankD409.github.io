// Titles, canonical URLs, and the structured data: the bits of <head> every
// page builds the same way.
import { site } from '../site'

// "Writing · Mayank Deshpande", or the name and role for the homepage.
export function pageTitle(title?: string): string {
  if (!title) {
    return `${site.name} · ${site.role}`
  }
  return `${title} · ${site.name}`
}

// One URL per page, with a trailing slash. GitHub Pages redirects /blog to
// /blog/ (the page is a directory with an index.html), so the slash form is
// the one that actually serves, and the sitemap uses it too.
export function canonicalUrl(pathname: string): string {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  return new URL(path, site.url).href
}

// The Person the site is about. Same facts the old head.js sent, so nothing
// search engines already know changes.
export function personJsonLd() {
  return {
    '@type': 'Person',
    '@id': `${site.url}/#person`,
    name: site.name,
    url: site.url,
    image: `${site.url}/og.png`,
    jobTitle: site.role,
    description: site.description,
    worksFor: {
      '@type': 'Organization',
      name: site.employer.name,
      url: site.employer.url,
    },
    alumniOf: site.education.map((school) => ({
      '@type': 'CollegeOrUniversity',
      name: school.school,
    })),
    knowsAbout: site.knowsAbout,
    sameAs: site.socials.map((social) => social.url),
  }
}

export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    url: site.url,
    name: site.name,
    inLanguage: 'en',
    publisher: { '@id': `${site.url}/#person` },
  }
}
