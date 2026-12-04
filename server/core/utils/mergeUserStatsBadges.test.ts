// server/core/utils/mergeUserStatsBadges.test.ts
import { describe, expect, it } from 'vitest'
import { mergeUserStatsBadges } from './mergeUserStatsBadges'

describe('mergeUserStatsBadges', () => {
  it('url と label の組み合わせで重複を除き、既存の順序を保って追加する', () => {
    const current = [
      { url: 'same', label: 'A' },
      { url: 'other', label: 'B' },
    ]
    const result = mergeUserStatsBadges(current, [
      { url: 'same', label: 'A' },
      { url: 'same', label: 'C' },
      { url: 'new', label: 'D' },
    ])
    expect(result).toEqual([
      { url: 'same', label: 'A' },
      { url: 'other', label: 'B' },
      { url: 'same', label: 'C' },
      { url: 'new', label: 'D' },
    ])
  })
})
