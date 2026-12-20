// Dates in content are YAML dates, which parse to midnight UTC. Everything here
// reads them in UTC, so a January 1 date never turns into December 31 for a
// visitor west of Greenwich.

const monthYear = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const longDate = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function year(date: Date): number {
  return date.getUTCFullYear()
}

// "2025 – now", "2024", "2022 – 2023". No end date means still there.
export function formatRange(start: Date, end?: Date): string {
  const from = year(start)
  if (!end) {
    return `${from} – now`
  }
  const to = year(end)
  return from === to ? String(from) : `${from} – ${to}`
}

// "Oct 2024"
export function formatMonthYear(date: Date): string {
  return monthYear.format(date)
}

// "October 15, 2024"
export function formatLongDate(date: Date): string {
  return longDate.format(date)
}

// "2024-10-15", for <time datetime>
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}
