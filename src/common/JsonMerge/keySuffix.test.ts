// src/common/JsonMerge/keySuffix.test.ts
import { describe, expect, it } from 'vitest'
import { applyKeySuffix } from './keySuffix'
import { eventItem, makeData } from './jsonMergeTestData'

describe('applyKeySuffix', () => {
  const data = makeData({
    events: { comments: [eventItem('greet', { mikujiKey: 'box' }), eventItem('nobox')] },
    assets: { mikuji: { box: { key: 'box' } } },
  })

  it('接尾辞が無ければ、そのまま返す', () => {
    expect(applyKeySuffix(data, '')).toBe(data)
    expect(applyKeySuffix(data, undefined)).toBe(data)
  })

  it('events の key・mikuji の key に付け、mikujiKey も合わせる (先頭は大文字にする)', () => {
    const result = applyKeySuffix(data, 'sub')

    expect(result.events.comments.map((e) => e.key)).toEqual(['greetSub', 'noboxSub'])
    expect(result.events.comments[0].mikujiKey).toBe('boxSub')
    expect(result.events.comments[1].mikujiKey).toBeUndefined()
    expect(Object.keys(result.assets.mikuji)).toEqual(['boxSub'])
    expect(result.assets.mikuji.boxSub.key).toBe('boxSub')
  })

  it('元のデータは書き換えない', () => {
    applyKeySuffix(data, 'sub')
    expect(data.events.comments[0].key).toBe('greet')
  })

  it('events・assets の欠けた生の JSON でも落ちない', () => {
    expect(() => applyKeySuffix({} as never, 'sub')).not.toThrow()
  })
})
