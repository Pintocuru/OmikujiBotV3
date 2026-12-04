// src/console/control/UsersConsole/scripts/recordTitle.test.ts
import { describe, expect, it } from 'vitest'
import { recentTitles, suggestNextTitle } from './recordTitle'

describe('suggestNextTitle', () => {
  it('末尾の番号を +1 する', () => {
    expect(suggestNextTitle('クイズ大会 #3')).toBe('クイズ大会 #4')
    expect(suggestNextTitle('第9回おみくじ杯')).toBe('第10回おみくじ杯')
    expect(suggestNextTitle('A1 vs B2')).toBe('A1 vs B3')
  })

  it('桁数と全角数字を保つ', () => {
    expect(suggestNextTitle('week-009')).toBe('week-010')
    expect(suggestNextTitle('第３回')).toBe('第４回')
    expect(suggestNextTitle('第９回')).toBe('第１０回')
  })

  it('番号がなければ前回と同じタイトルにする', () => {
    expect(suggestNextTitle('雑談配信')).toBe('雑談配信')
    expect(suggestNextTitle('')).toBe('')
  })
})

describe('recentTitles', () => {
  it('空欄と重複を除いて、直近の候補だけを返す', () => {
    expect(recentTitles(['B', '', 'A', 'B', ' C '], 3)).toEqual(['B', 'A', 'C'])
    expect(recentTitles(['1', '2', '3'], 2)).toEqual(['1', '2'])
  })
})
