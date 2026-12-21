import { describe, expect, test } from 'vitest'
import { formatLongDate, formatMonthYear, formatRange, isoDate, year } from '../../src/lib/dates'

// Content dates are midnight UTC. Austin is six hours behind, so anything that
// read them with local getters would call January 1 "December 31".
process.env.TZ = 'America/Chicago'

describe('formatRange', () => {
  test('no end date means still there', () => {
    expect(formatRange(new Date('2025-10-01'))).toBe('2025 – now')
  })

  test('start and end in the same year collapse to one year', () => {
    expect(formatRange(new Date('2024-05-01'), new Date('2024-12-01'))).toBe('2024')
  })

  test('different years get an en dash', () => {
    expect(formatRange(new Date('2022-05-01'), new Date('2023-07-01'))).toBe('2022 – 2023')
  })

  test('January 1 stays in its own year west of Greenwich', () => {
    expect(year(new Date('2024-01-01'))).toBe(2024)
    expect(formatRange(new Date('2024-01-01'), new Date('2024-06-01'))).toBe('2024')
  })
})

describe('other formats', () => {
  const date = new Date('2024-10-15')

  test('month and year', () => {
    expect(formatMonthYear(date)).toBe('Oct 2024')
  })

  test('long date', () => {
    expect(formatLongDate(date)).toBe('October 15, 2024')
  })

  test('iso date for <time>', () => {
    expect(isoDate(date)).toBe('2024-10-15')
  })
})
