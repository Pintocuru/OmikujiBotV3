// src/types/OmikujiData/assets/OmikujiItemSchema.test.ts
import { describe, expect, it } from 'vitest'
import { OmikujiItemControlSchema } from './OmikujiItemSchema'

describe('OmikujiItemControlSchema の notice', () => {
  it('notice がない既存データは、通知なし(title 空)の既定値で読める', () => {
    const item = OmikujiItemControlSchema.parse({ kind: 'control', command: 'return' })
    expect(item.notice).toEqual({ kind: 'warning', title: '', text: '' })
  })

  it('設定した notice を保持する', () => {
    const item = OmikujiItemControlSchema.parse({
      kind: 'control',
      notice: { kind: 'error', title: 'T', text: 'X' },
    })
    expect(item.notice).toEqual({ kind: 'error', title: 'T', text: 'X' })
  })

  it('不正な kind は warning に戻し、他のフィールドは残す', () => {
    const item = OmikujiItemControlSchema.parse({
      kind: 'control',
      notice: { kind: 'cooldown', title: 'T' },
    })
    expect(item.notice).toEqual({ kind: 'warning', title: 'T', text: '' })
  })
})
