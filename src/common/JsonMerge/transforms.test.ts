// src/common/JsonMerge/transforms.test.ts
import { describe, expect, it } from 'vitest'
import { applyOrderOffset } from './transforms'
import { makeData } from './jsonMergeTestData'

describe('applyOrderOffset', () => {
  it('assets のすべてのアイテムの order に加算する (order が無ければ 0 とみなす)', () => {
    const data = makeData({
      assets: { mikuji: { m: { key: 'm', order: 2 } }, scenarios: { s: { key: 's' } } },
    })

    const result = applyOrderOffset(data, 100)

    expect(result.assets.mikuji.m.order).toBe(102)
    expect((result.assets.scenarios.s as { order: number }).order).toBe(100)
  })

  it('元のデータは書き換えない', () => {
    const data = makeData({ assets: { mikuji: { m: { key: 'm', order: 1 } } } })
    applyOrderOffset(data, 10)
    expect(data.assets.mikuji.m.order).toBe(1)
  })

  it('events・assets の欠けた生の JSON でも落ちない', () => {
    expect(() => applyOrderOffset({} as never, 100)).not.toThrow()
  })
})
