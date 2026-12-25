// src/types/OmikujiData/events/eventTarget.test.ts
import { describe, expect, it } from 'vitest'
import { getEventTarget } from './eventTarget'
import { TimerEventSchema } from './EventSchema'

describe('getEventTarget', () => {
  it('両方あるときは mikujiKey を優先する', () => {
    expect(getEventTarget({ mikujiKey: 'box', scenarioKey: 'sc' })).toEqual({ kind: 'mikuji', key: 'box' })
  })

  it('scenarioKey だけなら直接接続、両方空なら未接続', () => {
    expect(getEventTarget({ mikujiKey: '', scenarioKey: 'sc' })).toEqual({ kind: 'scenario', key: 'sc' })
    expect(getEventTarget({ mikujiKey: '', scenarioKey: '' })).toEqual({ kind: 'none', key: '' })
  })

  it('scenarioKey のない既存データは、そのまま読める', () => {
    const event = TimerEventSchema.parse({ mikujiKey: 'box' })
    expect(event.mikujiKey).toBe('box')
    expect(event.scenarioKey).toBe('')
    expect(event.cooldownSeconds).toBeUndefined()
  })
})
