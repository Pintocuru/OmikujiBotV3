// src/i18n/mergeLocaleMessages.ts
// 言語別の文言ファイルを 1 つの辞書へまとめる共有処理(本体の editor 系 i18n 用)
import type { LocaleType } from '@/types/OmikujiData'

type Messages = Record<string, any>

// 言語ごとの辞書。ルート index は { ja: {...} } の形で export する
export type LocaleMessages = Partial<Record<LocaleType, Record<string, unknown>>>

const isPlainObject = (v: unknown): v is Messages => typeof v === 'object' && v !== null && !Array.isArray(v)

// 深いマージ（浅いスプレッドだと、同じ最上位キーを持つファイル同士で後勝ちに上書きされ、キーが消える）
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

/** 素のメッセージオブジェクトを深くマージして、新しいオブジェクトを返す(入力は書き換えない) */
export const mergeMessages = (...sources: (Messages | undefined)[]): Messages => {
  const merged: Messages = {}
  for (const source of sources) if (source) deepMerge(merged, source)
  return merged
}

/** `import * as x` で得たモジュールの export のうち、プレーンなオブジェクトだけをメッセージとしてまとめる */
export const mergeMessageModules = (modules: readonly Record<string, unknown>[]): Messages =>
  mergeMessages(...modules.flatMap((mod) => Object.values(mod).filter(isPlainObject)))
