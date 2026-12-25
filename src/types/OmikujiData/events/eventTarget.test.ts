// src/types/OmikujiData/events/eventTarget.test.ts
import { describe, expect, it } from 'vitest'
import { getEventTarget } from './eventTarget'
import { TimerEventSchema } from './EventSchema'

describe('getEventTarget', () => {
  it('destination の接続先を返し、null と空の key は未接続', () => {
    expect(getEventTarget({ destination: { kind: 'mikuji', key: 'box' } })).toEqual({ kind: 'mikuji', key: 'box' })
    expect(getEventTarget({ destination: { kind: 'scenario', key: 'sc' } })).toEqual({ kind: 'scenario', key: 'sc' })
    expect(getEventTarget({ destination: { kind: 'scenario', key: '' } })).toEqual({ kind: 'none', key: '' })
    expect(getEventTarget(TimerEventSchema.parse({}))).toEqual({ kind: 'none', key: '' })
  })
})
