// src/games/shared/winTier.test.ts
import { describe, expect, it } from 'vitest'
import { findWinTier, winBanner, WIN_TIER_LABELS, type WinThresholds } from './winTier'
import { containsJapanese } from './containsJapanese'

const thresholds: WinThresholds = [
  [5000, 'jackpot'],
  [1000, 'big'],
  [500, 'hit'],
]

describe('findWinTier', () => {
  it('配当以下で最初に当てはまる段階を返し、届かなければ null', () => {
    expect(findWinTier(9999, thresholds)).toBe('jackpot')
    expect(findWinTier(1000, thresholds)).toBe('big')
    expect(findWinTier(500, thresholds)).toBe('hit')
    expect(findWinTier(499, thresholds)).toBeNull()
  })
})

describe('winBanner', () => {
  it('ラベルの後ろに空白を1つ付け、段階が無ければ空文字', () => {
    expect(winBanner('big')).toBe('🎯BIG WIN🎯 ')
    expect(winBanner(null)).toBe('')
  })
  it('ラベルに日本語を含まない(言語によらず共通のため)', () => {
    for (const label of Object.values(WIN_TIER_LABELS)) expect(containsJapanese(label)).toBe(false)
  })
})
