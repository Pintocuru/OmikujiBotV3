// src/console/common/scripts/imeEnter.test.ts
import { describe, expect, it, vi } from 'vitest'
import { isImeEnter, onEnter } from './imeEnter'

const key = (init: Partial<KeyboardEvent>) =>
  ({ isComposing: false, keyCode: 13, preventDefault: vi.fn(), ...init }) as unknown as KeyboardEvent

describe('onEnter', () => {
  it('通常の Enter では handler を呼ぶ', () => {
    const handler = vi.fn()
    onEnter(key({}), handler)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('変換中・変換確定の Enter では handler を呼ばない', () => {
    const handler = vi.fn()
    onEnter(key({ isComposing: true }), handler)
    onEnter(key({ keyCode: 229 }), handler)
    expect(handler).not.toHaveBeenCalled()
    expect(isImeEnter(key({ keyCode: 229 }))).toBe(true)
  })
})
