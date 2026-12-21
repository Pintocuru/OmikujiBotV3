// src/types/generator/scripts/BotMessageSlotMap.test.ts
import { describe, expect, it } from 'vitest'
import { registerUiMessageSpecs } from './BotMessageSlotMap'

describe('registerUiMessageSpecs', () => {
  it("commentBubble 以外の bubble: 'comment' は登録時に例外になる", () => {
    expect(() => registerUiMessageSpecs({ flashBanner: { bubble: 'comment', slots: [] } })).toThrow(
      /bubble: 'comment' を使えません/
    )
  })

  it('bubble: false の登録は通る', () => {
    expect(() => registerUiMessageSpecs({ flashBanner: { bubble: false, slots: ['message'] } })).not.toThrow()
  })
})
