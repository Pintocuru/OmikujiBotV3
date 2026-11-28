// src/i18n/editorI18n.ts
import { createI18n } from 'vue-i18n'
import { messageModules } from '@/i18n/editor'

// 対応ロケール。翻訳ファイルの export のうち、これらをキーに持つオブジェクトだけをメッセージとして扱う
const LOCALES = ['ja', 'en'] as const

type Messages = Record<string, any>

type MessageModules = Record<string, Record<string, unknown>>

const isPlainObject = (v: unknown): v is Messages => typeof v === 'object' && v !== null && !Array.isArray(v)

// 2. 深いマージ（浅いスプレッドだと、同じ最上位キーを持つファイル同士で後勝ちに上書きされ、キーが消える）
const deepMerge = (target: Messages, source: Messages): Messages => {
  for (const key of Object.keys(source)) {
    const src = source[key]
    const dst = target[key]
    if (isPlainObject(src) && isPlainObject(dst)) {
      deepMerge(dst, src)
    } else if (isPlainObject(src)) {
      target[key] = deepMerge({}, src)
    } else {
      if (process.env.NODE_ENV !== 'production' && key in target && target[key] !== src) {
        console.warn(`[i18n] メッセージキーが重複しています: ${key}`)
      }
      target[key] = src
    }
  }
  return target
}

// 3. 言語ごとにメッセージをまとめる
const buildMessages = (modules: MessageModules): Record<string, Messages> => {
  const messages: Record<string, Messages> = Object.fromEntries(LOCALES.map((l) => [l, {}]))

  for (const path in modules) {
    const mod = modules[path]
    for (const exportName in mod) {
      const fileMessages = mod[exportName]
      if (!isPlainObject(fileMessages)) continue

      for (const lang of LOCALES) {
        const langMessages = fileMessages[lang]
        if (isPlainObject(langMessages)) deepMerge(messages[lang], langMessages)
      }
    }
  }
  return messages
}

// messages の型推論が深くなり ts(2589) になるため、ジェネリクスを明示する
const i18n = createI18n<false>({
  locale: 'ja',
  fallbackLocale: 'ja',
  legacy: false,
  messages: buildMessages(messageModules),
})

/**
 * 後から翻訳を足す (Private UI など)
 * このモジュールは main.ts の静的 import で先に読み込まれるため、登録してから読み込ませることはできない。
 * 起動後に、作成済みの i18n へマージする
 */
export const addMessages = (modules: MessageModules): void => {
  const added = buildMessages(modules)
  for (const lang of LOCALES) i18n.global.mergeLocaleMessage(lang, added[lang])
}

export default i18n
