// src/i18n/editor/placeholderPipe.test.ts
import { describe, expect, it } from 'vitest'
import { createI18n } from 'vue-i18n'
import { placeholderMessages as ja } from './ja/assets/PlaceholderMessages'
import { placeholderMessages as en } from './en/assets/PlaceholderMessages'

// vue-i18n では「|」が複数形の区切りになる。条件の書き方の説明に「|」が残っているか確認する
describe('プレースホルダーの条件の説明', () => {
  const i18n = createI18n({ legacy: false, locale: 'ja', messages: { ja, en } })

  it.each(['ja', 'en'] as const)('%s: 「|」を含めて全文が表示される', (locale) => {
    const t = (key: string) => i18n.global.t(key, {}, { locale })
    expect(t('placeholder.conditionFormat')).toContain(' | ')
    expect(t('placeholder.conditionFormat')).toContain('index == 1')
    expect(t('placeholder.conditionFormat').endsWith('.') || t('placeholder.conditionFormat').endsWith('。')).toBe(true)
    expect(t('placeholder.conditionHint')).toContain(' | ')
  })
})
