// src/types/OmikujiData/common/SettingsSchema.test.ts
import { describe, expect, it } from 'vitest'
import { locales, SettingsSchema } from '@/types/OmikujiData'

describe('SettingsSchema editor.locale', () => {
  it('対応ロケールは ja のみで、表示名を持つ', () => {
    expect(locales).toEqual([{ value: 'ja', label: '日本語' }])
  })

  it('保存済みの locale: "en" は ja に戻る', () => {
    expect(SettingsSchema.parse({ editor: { locale: 'en' } }).editor.locale).toBe('ja')
  })

  it('locale: "ja" はそのまま', () => {
    expect(SettingsSchema.parse({ editor: { locale: 'ja' } }).editor.locale).toBe('ja')
  })
})
