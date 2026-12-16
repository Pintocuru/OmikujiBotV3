// src/common/buildValidation/validateAgainstBuild.test.ts
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n/editorI18n'
import {
  formatBuildMismatchMessage,
  repairUnsupportedLayout,
  type BuildMismatchTranslate,
} from './validateAgainstBuild'
import { registerLayout } from '@/ui/uiRegistry'
import type { OmikujiDataType } from '@/types/OmikujiData'

const originalLocale = i18n.global.locale.value
const translate: BuildMismatchTranslate = (key, values) => String(i18n.global.t(key, values ?? {}))

afterEach(() => {
  i18n.global.locale.value = originalLocale
})

describe('formatBuildMismatchMessage', () => {
  it.each([
    ['ja', 'このデータは、このビルドで未対応の機能(UI: missingUi)を含んでいます。対応するビルドで開いてください'],
  ])('formats the %s locale', (locale, expected) => {
    i18n.global.locale.value = locale

    expect(formatBuildMismatchMessage([{ type: 'ui', key: 'missingUi' }], translate)).toBe(expected)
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
