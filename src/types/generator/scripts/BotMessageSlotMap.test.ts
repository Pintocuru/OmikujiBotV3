// src/types/generator/scripts/BotMessageSlotMap.test.ts
import { describe, expect, it } from 'vitest'
import { registerUiMessageSpecs } from './BotMessageSlotMap'

describe('registerUiMessageSpecs', () => {
  it('postSlots が slots にない名前を含むと登録時に例外になる', () => {
    expect(() => registerUiMessageSpecs({ flashBanner: { slots: ['message'], postSlots: ['other'] } })).toThrow(
      /postSlots/
    )
  })

  it('postSlots のない postByDefault は例外になる', () => {
    expect(() => registerUiMessageSpecs({ flashBanner: { slots: ['message'], postByDefault: true } })).toThrow(
      /postSlots/
    )
  })

  it('正しい登録は通る', () => {
    expect(() => registerUiMessageSpecs({ flashBanner: { slots: ['message'] } })).not.toThrow()
  })
})
