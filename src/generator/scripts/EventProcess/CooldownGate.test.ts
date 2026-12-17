// src/generator/scripts/EventProcess/CooldownGate.test.ts
import { describe, expect, it } from 'vitest'
import { acquireCooldown, canCooldownBlock } from './CooldownGate'

describe('canCooldownBlock', () => {
  it('0秒は正の値に止められうる', () => {
    expect(canCooldownBlock(1, 0)).toBe(true)
    expect(canCooldownBlock(5, 0)).toBe(true)
  })

  it('0秒は他を止めない', () => {
    expect(canCooldownBlock(0, -1)).toBe(false)
    expect(canCooldownBlock(0, 0)).toBe(false)
    expect(canCooldownBlock(0, 1)).toBe(false)
  })

  it('負数はそれより小さいものだけ止める', () => {
    expect(canCooldownBlock(-3, -4)).toBe(true)
    expect(canCooldownBlock(-3, 0)).toBe(false)
  })
})

describe('acquireCooldown', () => {
  it('直前が5秒なら、0秒は5秒間ブロックされる', () => {
    const t0 = 1_000_000
    expect(acquireCooldown(5, 'a', t0).allowed).toBe(true)
    const blocked = acquireCooldown(0, 'b', t0 + 1000)
    expect(blocked.allowed).toBe(false)
    if (!blocked.allowed) expect(blocked.remainingSeconds).toBe(4)
    expect(acquireCooldown(0, 'b', t0 + 5000).allowed).toBe(true)
  })
})
