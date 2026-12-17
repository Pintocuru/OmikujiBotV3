// src/generator/scripts/EventProcess/CooldownGate.test.ts
import { describe, expect, it } from 'vitest'
import { acquireCooldown, canCooldownBlock } from './CooldownGate'

describe('canCooldownBlock', () => {
  it('0秒は正の値に止められうる', () => {
    expect(canCooldownBlock(1, 0)).toBe(true)
    expect(canCooldownBlock(5, 0)).toBe(true)
  })

  it('0秒は負数を止める', () => {
    expect(canCooldownBlock(0, -1)).toBe(true)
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

  it('直前が1秒でも、-8は8秒経つまでブロックされる', () => {
    const t0 = 3_000_000
    expect(acquireCooldown(1, 'a', t0).allowed).toBe(true)
    expect(acquireCooldown(-8, 'b', t0 + 2000).allowed).toBe(false)
    expect(acquireCooldown(-8, 'b', t0 + 8000).allowed).toBe(true)
  })

  it('直前が0秒なら、負数はその絶対値の秒数ブロックされる', () => {
    const t0 = 4_000_000
    expect(acquireCooldown(0, 'a', t0).allowed).toBe(true)
    expect(acquireCooldown(-4, 'b', t0 + 1000).allowed).toBe(false)
    expect(acquireCooldown(-4, 'b', t0 + 4000).allowed).toBe(true)
  })
})
