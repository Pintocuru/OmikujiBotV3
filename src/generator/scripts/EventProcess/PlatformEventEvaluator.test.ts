// src/generator/scripts/EventProcess/PlatformEventEvaluator.test.ts
import { describe, expect, it } from 'vitest'
import { PlatformEventsEventSchema } from '@/types/OmikujiData'
import { filterPlatformEvents, parsePlatformEventValues } from './PlatformEventEvaluator'

describe('PlatformEventEvaluator', () => {
  it('選んだ kind の有効なルールだけ返す(未選択は発火しない)', () => {
    const rules = [
      PlatformEventsEventSchema.parse({ key: 'a', trigger: { kinds: ['raid'] } }),
      PlatformEventsEventSchema.parse({ key: 'b', trigger: {} }),
      PlatformEventsEventSchema.parse({ key: 'c', isEnabled: false, trigger: { kinds: ['raid'] } }),
    ]
    expect(filterPlatformEvents(rules, 'raid').map((rule) => rule.key)).toEqual(['a'])
    expect(filterPlatformEvents(rules, 'visited')).toEqual([])
  })

  it('無い項目は空にする', () => {
    expect(parsePlatformEventValues({ event: { kind: 'raid' }, message: 'm' })).toEqual({
      eventKind: 'raid',
      eventPhase: '',
      eventMessage: 'm',
      eventUser: '',
    })
  })
})
