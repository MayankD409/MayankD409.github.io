import { expect, test } from 'vitest'
import { tagSlug } from '../../src/lib/slugs'

// These four are the tags the old site published under /blog/tags/. Their
// slugs are URLs people may have bookmarked, so they must not change.
test('the old tag URLs survive', () => {
  expect(tagSlug('Reinforcement Learning')).toBe('reinforcement-learning')
  expect(tagSlug('Traffic Management')).toBe('traffic-management')
  expect(tagSlug('Machine Learning')).toBe('machine-learning')
  expect(tagSlug('AI')).toBe('ai')
})

test('stray whitespace and punctuation fall away', () => {
  expect(tagSlug('  Point   Clouds ')).toBe('point-clouds')
  expect(tagSlug('C++')).toBe('c')
  expect(tagSlug('Vision-Language Models')).toBe('vision-language-models')
})
