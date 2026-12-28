// tools/i18nUsage/dictionary.ts
// 本体と Product の日本語辞書を読み込み、パスごとの情報にまとめる
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { editorMessages } from '../../src/i18n/editor'
import type { DictionaryOrigin } from './types'

const productI18nPath = resolve('products/src/i18n/index.ts')
// Product は任意 (サブモジュール未取得の clone でも本体だけで動く)。未取得なら Product 辞書は空として扱う。
// tsc が解決を試みないようファイル URL で読み込む。
export const productAvailable = existsSync(productI18nPath)
const { privateMessages }: { privateMessages: { ja?: unknown }[] } = productAvailable
  ? await import(pathToFileURL(productI18nPath).href)
  : { privateMessages: [] }
export const leafKeys: string[] = []
export const allPaths = new Set<string>()
export const leafOrigins = new Map<string, Set<DictionaryOrigin>>()
// 衝突の分類用: 由来ごとの葉の値と、各パスの型
export const leafValues = new Map<string, Map<DictionaryOrigin, string>>()
export const pathKinds = new Map<string, Map<DictionaryOrigin, string>>()
const kindOf = (value: unknown): string =>
  typeof value === 'string'
    ? 'string'
    : Array.isArray(value)
      ? 'array'
      : value && typeof value === 'object'
        ? 'object'
        : typeof value
const flatten = (value: unknown, origin: DictionaryOrigin, prefix = ''): void => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? prefix + '.' + key : key
    allPaths.add(path)
    let kinds = pathKinds.get(path)
    if (!kinds) {
      kinds = new Map()
      pathKinds.set(path, kinds)
    }
    kinds.set(origin, kindOf(child))
    if (typeof child === 'string') {
      let origins = leafOrigins.get(path)
      if (!origins) {
        origins = new Set()
        leafOrigins.set(path, origins)
        leafKeys.push(path)
      }
      origins.add(origin)
      let values = leafValues.get(path)
      if (!values) {
        values = new Map()
        leafValues.set(path, values)
      }
      values.set(origin, child)
    } else flatten(child, origin, path)
  }
}
flatten(editorMessages.ja, 'main')
for (const messages of privateMessages) {
  if (messages.ja) flatten(messages.ja, 'Product')
}
