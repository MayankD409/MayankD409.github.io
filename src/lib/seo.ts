// Titles and the other bits of <head> that every page builds the same way.
import { site } from '../site'

// "Writing · Mayank Deshpande", or the name and role for the homepage.
export function pageTitle(title?: string): string {
  if (!title) {
    return `${site.name} · ${site.role}`
  }
  return `${title} · ${site.name}`
}
