// src/common/JsonMerge/merger.test.ts
import { describe, expect, it } from 'vitest'
import { mergeOmikujiData } from './merger'
import { eventItem, makeData } from './jsonMergeTestData'

describe('mergeOmikujiData', () => {
  it('events は連結し、assets は同じキーなら後のデータで上書きする', () => {
    const a = makeData({
      events: { comments: [eventItem('a')] },
      assets: { mikuji: { x: { key: 'x', from: 'a' }, y: { key: 'y' } } },
    })
    const b = makeData({ events: { comments: [eventItem('b')] }, assets: { mikuji: { x: { key: 'x', from: 'b' } } } })

    const merged = mergeOmikujiData(a, b)

    expect(merged.events.comments.map((e) => e.key)).toEqual(['a', 'b'])
    expect(merged.assets.mikuji).toEqual({ x: { key: 'x', from: 'b' }, y: { key: 'y' } })
  })

  it('characters は、最後のデータのものに統一する (前のデータのキャラは残さない)', () => {
    const a = makeData({ assets: { characters: { old: { key: 'old' } } } })
    const b = makeData({ assets: { characters: { main: { key: 'main' } } } })

    expect(Object.keys(mergeOmikujiData(a, b).assets.characters)).toEqual(['main'])
  })

  it('assets・events の無いデータが混ざっても落ちない (生の JSON)', () => {
    const raw = { jsonMerge: [] } as never
    expect(() => mergeOmikujiData(raw, makeData())).not.toThrow()
  })

  it('空の配列は空のオブジェクトを返す', () => {
    expect(mergeOmikujiData()).toEqual({})
  })
})
