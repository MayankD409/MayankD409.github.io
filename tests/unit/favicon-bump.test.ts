import { describe, expect, test } from 'vitest'
import { BUMP_MS, ease, poseAt } from '../../src/lib/favicon-bump'

const rest = { scale: 1, rotate: 0 }

describe('poseAt', () => {
  test('starts and ends at rest', () => {
    expect(poseAt(0)).toEqual(rest)
    expect(poseAt(BUMP_MS)).toEqual(rest)
  })

  test('stays at rest before and after the bump', () => {
    expect(poseAt(-40)).toEqual(rest)
    expect(poseAt(BUMP_MS * 3)).toEqual(rest)
  })

  test('pulls back, then punches out toward you', () => {
    expect(poseAt(BUMP_MS * 0.2)).toEqual({ scale: 0.95, rotate: -2 })
    expect(poseAt(BUMP_MS * 0.4)).toEqual({ scale: 1.1, rotate: 2 })
  })

  test('grows the whole way from the pull-back to the punch', () => {
    const scales = Array.from({ length: 21 }, (_, i) => poseAt(BUMP_MS * (0.2 + i * 0.01)).scale)
    const sorted = [...scales].sort((a, b) => a - b)
    expect(scales).toEqual(sorted)
  })
})

describe('ease', () => {
  test('runs from 0 to 1', () => {
    expect(ease(0)).toBe(0)
    expect(ease(1)).toBe(1)
  })

  // Worked out by hand from the control points: at t = 0.5 the Bézier sits at
  // (0.35, 0.7625), and at t = 0.25 at (0.184375, 0.4515625).
  test('follows CSS cubic-bezier(.3, .7, .3, 1)', () => {
    expect(ease(0.35)).toBeCloseTo(0.7625, 4)
    expect(ease(0.184375)).toBeCloseTo(0.4515625, 4)
  })
})
