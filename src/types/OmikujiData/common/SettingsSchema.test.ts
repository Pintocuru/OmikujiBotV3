// src/types/OmikujiData/common/SettingsSchema.test.ts
import { describe, expect, it } from 'vitest'
import { gameLocales, locales, SettingsSchema } from '@/types/OmikujiData'
describe('SettingsSchema editor.locale', () => {
  it('対応ロケールは ja/en で、表示名を持つ', () => {
    expect(locales).toEqual([
      { value: 'ja', label: '日本語' },
      { value: 'en', label: 'English' },
    ])
  })
  it('locale: "en" はそのまま通る', () => {
    expect(SettingsSchema.parse({ editor: { locale: 'en' } }).editor.locale).toBe('en')
  })
  it('locale: "ja" はそのまま', () => {
    expect(SettingsSchema.parse({ editor: { locale: 'ja' } }).editor.locale).toBe('ja')
  })
})

describe('SettingsSchema generator.locale (配信の言語)', () => {
  it('対応言語は ja/en/ko で、editor.locale とは別に持つ', () => {
    expect(gameLocales.map((l) => l.value)).toEqual(['ja', 'en', 'ko'])
    expect(locales.map((l) => l.value)).toEqual(['ja', 'en'])
  })
  it('未設定・不正値は ja になる', () => {
    expect(SettingsSchema.parse({}).generator.locale).toBe('ja')
    expect(SettingsSchema.parse({ generator: { locale: 'xx' } }).generator.locale).toBe('ja')
  })
  it('ko はそのまま通り、editor.locale に影響しない', () => {
    const settings = SettingsSchema.parse({ generator: { locale: 'ko' }, editor: { locale: 'en' } })
    expect(settings.generator.locale).toBe('ko')
    expect(settings.editor.locale).toBe('en')
  })
})
