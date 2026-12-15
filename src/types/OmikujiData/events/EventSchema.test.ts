// src/types/OmikujiData/events/EventSchema.test.ts
import { describe, expect, it } from 'vitest'
import { ReactionEventSchema } from './EventSchema'

describe('ReactionEventSchema legacy burst migration', () => {
  it.each(['burstReach', 'burstSustain', 'burstDrop'])('%s は無効化して新条件の初期値にする', (comparison) => {
    const event = ReactionEventSchema.parse({
      isEnabled: true,
      trigger: { reactions: ['heart'], comparison, value: 1, triggerLevel: 3 },
    })
    expect(event.isEnabled).toBe(false)
    expect(event.trigger.comparison).toBe('windowReach')
    expect(event.trigger.value).toBe(50)
    expect(event.trigger.windowSeconds).toBe(10)
    expect(event.trigger.reactions).toEqual(['heart'])
  })
})
