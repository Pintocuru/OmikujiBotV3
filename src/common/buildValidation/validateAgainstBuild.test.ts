// src/common/buildValidation/validateAgainstBuild.test.ts
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n/editorI18n'
import {
  formatBuildMismatchMessage,
  repairUnsupportedLayout,
  type BuildMismatchTranslate,
} from './validateAgainstBuild'
import { registerLayout } from '@/ui/uiRegistry'
import { locales, type OmikujiDataType } from '@/types/OmikujiData'

const originalLocale = i18n.global.locale.value
const translate: BuildMismatchTranslate = (key, values) => String(i18n.global.t(key, values ?? {}))

afterEach(() => {
  i18n.global.locale.value = originalLocale
})

describe('formatBuildMismatchMessage', () => {
  it('ja の文言', () => {
    i18n.global.locale.value = 'ja'

    expect(formatBuildMismatchMessage([{ type: 'ui', key: 'missingUi' }], translate)).toBe(
      'このデータは、このビルドで未対応の機能(UI: missingUi)を含んでいます。対応するビルドで開いてください'
    )
  })

  // 翻訳が無いと、キーの文字列がそのまま出る。対応言語すべてで、翻訳が揃っていることを確かめる
  it.each(locales.map((l) => l.value))('%s: 翻訳キーが揃っている', (locale) => {
    i18n.global.locale.value = locale

    const message = formatBuildMismatchMessage(
      [
        { type: 'ui', key: 'k1' },
        { type: 'layout', key: 'k2' },
        { type: 'gameScript', key: 'k3' },
      ],
      translate
    )

    expect(message).not.toContain('buildMismatch')
    for (const key of ['k1', 'k2', 'k3']) expect(message).toContain(key)
  })
})

describe('repairUnsupportedLayout', () => {
  it('未登録レイアウトを既定レイアウトへ寄せる', () => {
    registerLayout({
      commentBubble: { category: 'main', loader: async () => ({ default: {} as never }) },
    })
    const data = { ui: { layout: 'removedLayout' } } as unknown as OmikujiDataType

    expect(repairUnsupportedLayout(data)).toEqual({ from: 'removedLayout', to: 'commentBubble' })
    expect(data.ui.layout).toBe('commentBubble')
    expect(repairUnsupportedLayout(data)).toBeUndefined()
  })
})
