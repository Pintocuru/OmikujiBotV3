// src/games/shared/gameMessages.ts
import { DEFAULT_GAME_LOCALE, type GameLocaleType } from '@/types/OmikujiData'

/**
 * GameScript の実行時メッセージ用の、Vue に依存しない小さな辞書
 *
 * - ja が基準。他の言語は一部だけ書いてよく、無いキーは ja で補う
 * - 差し込みは {name} 形式
 * - ユーザーが書いた文言(プリセット・パラメーター値)は翻訳しない。ここに置くのはゲーム自身の文言だけ
 */
export type GameMessageCatalog<K extends string> = { ja: Record<K, string> } & Partial<
  Record<Exclude<GameLocaleType, 'ja'>, Partial<Record<K, string>>>
>

export type GameMessageParams = Record<string, string | number>

export function defineGameMessages<K extends string>(catalog: GameMessageCatalog<K>) {
  return (locale: GameLocaleType | undefined, key: K, params?: GameMessageParams): string => {
    const template = catalog[locale ?? DEFAULT_GAME_LOCALE]?.[key] ?? catalog.ja[key]
    if (!params) return template
    return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole))
  }
}

const placeholdersOf = (text: string): string =>
  [...text.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',')

/**
 * 辞書の検査(テスト用): 指定した言語のキー欠落と、{name} の不一致を文字列で返す。空配列なら問題なし
 */
export function checkGameMessages<K extends string>(
  catalog: GameMessageCatalog<K>,
  locales: readonly GameLocaleType[]
): string[] {
  const problems: string[] = []
  for (const [key, base] of Object.entries<string>(catalog.ja)) {
    for (const locale of locales) {
      if (locale === 'ja') continue
      const text = (catalog[locale] as Record<string, string> | undefined)?.[key]
      if (text === undefined || text === '') problems.push(`${locale}.${key}: 未登録`)
      else if (placeholdersOf(text) !== placeholdersOf(base)) problems.push(`${locale}.${key}: {} の差し込みが ja と違う`)
    }
  }
  return problems
}
