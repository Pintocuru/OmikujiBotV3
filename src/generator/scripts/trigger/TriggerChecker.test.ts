// src/generator/scripts/trigger/TriggerChecker.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { CriteriaThresholdType } from '@/types/OmikujiData'

vi.mock('@/generator/stores/useAppStore', () => ({ useAppStore: () => ({}) }))

import { checkAllTriggers, checkNonCommentCriteriaTriggers } from './TriggerChecker'
import { compareValue } from './checkers/TriggerHelpers'
import { checkTimeRange } from './checkers/CheckTimeRange'

const omiken = (override: Partial<OmikenCommentType> = {}): OmikenCommentType =>
  ({
    userId: 'u1',
    userName: 'テスト',
    comment: 'こんにちは',
    accessLevel: [],
    giftKind: null,
    giftPrice: 0,
    meta: { tc: 1, lc: 1, no: 1, isAgain: false, isExternal: false },
    ...override,
  }) as unknown as OmikenCommentType

describe('checkAllTriggers', () => {
  it('未知の条件は満たさない扱い', () => {
    expect(checkAllTriggers(omiken(), { conditions: ['unknown'] })).toBe(false)
  })

  it('server: 既定は「接続中のみ」。false なら「未接続のみ」', () => {
    expect(checkAllTriggers(omiken(), { conditions: ['server'] }, true)).toBe(true)
    expect(checkAllTriggers(omiken(), { conditions: ['server'] }, false)).toBe(false)
    expect(checkAllTriggers(omiken(), { conditions: ['server'], server: false }, false)).toBe(true)
  })

  it('comment: 全角・大文字小文字を正規化して照合する', () => {
    expect(checkAllTriggers(omiken({ comment: 'ＨＥＬＬＯ' }), { conditions: ['comment'], comment: ['hello'] })).toBe(
      true
    )
  })
})

describe('checkNonCommentCriteriaTriggers', () => {
  const criteria = (conditions: string[], extra: object = {}) =>
    ({ conditions, server: true, timeRange: { start: 0, end: 24 }, ...extra }) as unknown as CriteriaThresholdType

  it('コメント系の条件は無視し、未知の条件は満たさない', () => {
    expect(checkNonCommentCriteriaTriggers(criteria(['comment', 'gift', 'expression']))).toBe(true)
    expect(checkNonCommentCriteriaTriggers(criteria(['unknown']))).toBe(false)
  })

  it('server: コメントイベントと同じ向きで判定する', () => {
    expect(checkNonCommentCriteriaTriggers(criteria(['server']), true)).toBe(true)
    expect(checkNonCommentCriteriaTriggers(criteria(['server']), false)).toBe(false)
    expect(checkNonCommentCriteriaTriggers(criteria(['server'], { server: false }), false)).toBe(true)
  })
})

describe('compareValue', () => {
  it('未知の比較は例外にせず false', () => {
    expect(compareValue(5, { comparison: 'unknown' as never, value: 1 })).toBe(false)
    expect(compareValue(10, { comparison: 'loop', value: 5 })).toBe(true)
  })
})

describe('checkTimeRange', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())
  const at = (hour: number) => vi.setSystemTime(new Date(2026, 0, 1, hour, 30))

  it('日をまたぐ範囲 (23-7時) を判定できる', () => {
    at(23)
    expect(checkTimeRange(23, 7)).toBe(true)
    at(3)
    expect(checkTimeRange(23, 7)).toBe(true)
    at(12)
    expect(checkTimeRange(23, 7)).toBe(false)
  })
})

describe('checkTimeRange: 開始と終了が同じ', () => {
  it('終日とみなす', () => {
    expect(checkTimeRange(0, 0)).toBe(true)
    expect(checkTimeRange(9, 9)).toBe(true)
  })
})

describe('checkUsername', () => {
  it('大文字小文字を区別しない (コメントと同じ)', () => {
    expect(checkAllTriggers(omiken({ userName: 'Alice' }), { conditions: ['username'], usernames: ['alice'] })).toBe(
      true
    )
    expect(checkAllTriggers(omiken({ userName: 'Alice' }), { conditions: ['username'], usernames: ['!ALICE'] })).toBe(
      false
    )
  })
})
