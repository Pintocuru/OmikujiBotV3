// src/i18n/editorI18n.ts
import { createI18n } from 'vue-i18n'
import { editorMessages } from '@/i18n/editor'
import { mergeMessages, type LocaleMessages } from '@/i18n/mergeLocaleMessages'
import { locales, type LocaleType } from '@/types/OmikujiData'

// 対応ロケール(SettingsSchema の locales が正)
const LOCALES: readonly LocaleType[] = locales.map((l) => l.value)

type Messages = Record<string, any>

// 言語ごとにメッセージをまとめる
const buildMessages = (messageSets: readonly LocaleMessages[]): Record<LocaleType, Messages> =>
  Object.fromEntries(LOCALES.map((lang) => [lang, mergeMessages(...messageSets.map((set) => set[lang]))])) as Record<
    LocaleType,
    Messages
  >

// messages の型推論が深くなり ts(2589) になるため、ジェネリクスを明示する
const i18n = createI18n<false>({
  locale: 'ja',
  fallbackLocale: 'ja',
  legacy: false,
  messages: buildMessages([editorMessages]),
})

/**
 * 後から翻訳を足す (Private UI など)
 * このモジュールは main.ts の静的 import で先に読み込まれるため、登録してから読み込ませることはできない。
 * 起動後に、作成済みの i18n へマージする
 */
export const addMessages = (messageSets: readonly LocaleMessages[]): void => {
  const added = buildMessages(messageSets)
  for (const lang of LOCALES) i18n.global.mergeLocaleMessage(lang, added[lang])
}

export default i18n
