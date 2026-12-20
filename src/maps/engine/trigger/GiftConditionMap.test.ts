// src/maps/engine/trigger/GiftConditionMap.test.ts
import { describe, expect, it } from 'vitest'
import { giftConditions } from '@/types/engine/trigger'
import { getGiftTier } from '@/generator/scripts/trigger/checkers/TriggerHelpers'
import { giftConditionMap } from './GiftConditionMap'

describe('giftConditionMap', () => {
  it('all を除く全ての段階に表示がある', () => {
    expect(Object.keys(giftConditionMap)).toEqual(giftConditions.filter((c) => c !== 'all'))
  })

  it('表示の金額帯が、判定(getGiftTier)の境界と一致する', () => {
    expect(giftConditionMap).toEqual({
      blue: '<¥200',
      lightBlue: '¥200-499',
      green: '¥500-999',
      yellow: '¥1000-1999',
      orange: '¥2000-4999',
      pink: '¥5000-9999',
      red: '¥10000-19999',
      purple: '¥20000+',
    })
    const cases: [number, string][] = [
      [0, 'blue'],
      [199, 'blue'],
      [200, 'lightBlue'],
      [499, 'lightBlue'],
      [500, 'green'],
      [999, 'green'],
      [1000, 'yellow'],
      [1999, 'yellow'],
      [2000, 'orange'],
      [4999, 'orange'],
      [5000, 'pink'],
      [9999, 'pink'],
      [10000, 'red'],
      [19999, 'red'],
      [20000, 'purple'],
      [1_000_000, 'purple'],
    ]
    for (const [price, tier] of cases) expect(getGiftTier(price)).toBe(tier)
  })
})
