// Marks the nav link whose section is on screen, so the page keeps telling you
// where you are. The margins mean "on screen" is the middle band of the
// viewport, not the top edge, which reads better while scrolling.

export function watchSections(links: HTMLAnchorElement[]) {
  const linkFor = new Map(links.map((link) => [link.hash.slice(1), link]))

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue
        }
        for (const link of links) {
          link.removeAttribute('aria-current')
        }
        linkFor.get(entry.target.id)?.setAttribute('aria-current', 'location')
      }
    },
    { rootMargin: '-35% 0px -55% 0px' },
  )

  for (const id of linkFor.keys()) {
    const section = document.getElementById(id)
    if (section) {
      observer.observe(section)
    }
  }
}
