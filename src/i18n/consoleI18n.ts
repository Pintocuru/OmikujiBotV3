// src/i18n/consoleI18n.ts
import { createI18n } from 'vue-i18n'
import { messages } from '@/i18n/console'

const LOCALES = ['ja', 'en'] as const
type Messages = Record<string, any>
type MessageModules = Record<string, Record<string, unknown>>

const isPlainObject = (value: unknown): value is Messages =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const deepMerge = (target: Messages, source: Messages): Messages => {
  for (const key of Object.keys(source)) {
    const src = source[key]
    const dst = target[key]
    if (isPlainObject(src) && isPlainObject(dst)) deepMerge(dst, src)
    else if (isPlainObject(src)) target[key] = deepMerge({}, src)
    else target[key] = src
  }
  return target
}

const buildMessages = (modules: MessageModules): Record<string, Messages> => {
  const messages: Record<string, Messages> = Object.fromEntries(LOCALES.map((locale) => [locale, {}]))
  for (const mod of Object.values(modules)) {
    for (const fileMessages of Object.values(mod)) {
      if (!isPlainObject(fileMessages)) continue
      for (const locale of LOCALES) {
        const localeMessages = fileMessages[locale]
        if (isPlainObject(localeMessages)) deepMerge(messages[locale], localeMessages)
      }
    }
  }
  return messages
}

const i18n = createI18n<false>({
  locale: 'ja',
  fallbackLocale: 'ja',
  legacy: false,
  // addConsoleMessages のマージで元の辞書が書き換わらないよう複製して渡す
  messages: structuredClone(messages),
})

/** Product などから Console 専用メッセージを追加する */
export const addConsoleMessages = (modules: MessageModules): void => {
  const added = buildMessages(modules)
  for (const locale of LOCALES) i18n.global.mergeLocaleMessage(locale, added[locale])
}

export default i18n
