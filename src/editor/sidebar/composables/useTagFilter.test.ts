// src/editor/sidebar/composables/useTagFilter.test.ts
import { describe, expect, it } from 'vitest'
import { TAG_FILTER_NONE, matchesTagFilter } from './useTagFilter'

describe('matchesTagFilter', () => {
  it('未選択(null)なら全件該当する', () => {
    expect(matchesTagFilter(null, ['a'])).toBe(true)
    expect(matchesTagFilter(null, [])).toBe(true)
    expect(matchesTagFilter(null, undefined)).toBe(true)
  })

  it('選択したタグを含む項目だけ該当する', () => {
    expect(matchesTagFilter('a', ['a', 'b'])).toBe(true)
    expect(matchesTagFilter('a', ['b'])).toBe(false)
    expect(matchesTagFilter('a', [])).toBe(false)
    expect(matchesTagFilter('a', undefined)).toBe(false)
  })

  it('「タグなし」はタグが1つも付いていない項目だけ該当する', () => {
    expect(matchesTagFilter(TAG_FILTER_NONE, [])).toBe(true)
    expect(matchesTagFilter(TAG_FILTER_NONE, undefined)).toBe(true)
    expect(matchesTagFilter(TAG_FILTER_NONE, ['a'])).toBe(false)
  })
})
