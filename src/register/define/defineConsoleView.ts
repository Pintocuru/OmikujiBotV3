// src/register/define/defineConsoleView.ts
import type { ConsoleViewMeta } from '@/console/types'
import { registerConsoleView, type ConsoleViewLoader } from '@/console/consoleRegistry'
import { registerConsoleViewMetadata, type ConsoleViewKey } from '@/console/maps/ConsoleViewMap'

/**
 * LiveConsole の画面 1 つぶんの登録情報(1 画面 = 1 定義)。
 * 各画面のフォルダに definition.ts として置き、register 側の一覧に足す。
 */
export type ConsoleViewDefinition = {
  /** 画面のキー */
  key: ConsoleViewKey
  /** 画面本体の loader */
  loader: ConsoleViewLoader
  /** 表示名・アイコン・カテゴリ・起動方式 */
  meta: ConsoleViewMeta
}

/** 型推論のためのヘルパー(実体は恒等関数) */
export const defineConsoleView = (def: ConsoleViewDefinition): ConsoleViewDefinition => def

/**
 * 定義をまとめて登録する。タブの並び順は、定義の並び順(登録済みのキーは元の位置のまま)。
 */
export const registerConsoleViewDefinitions = (defs: readonly ConsoleViewDefinition[]) => {
  const seen = new Set<string>()
  for (const { key } of defs) {
    if (seen.has(key)) throw new Error(`コンソール画面の定義が重複しています: ${key}`)
    seen.add(key)
  }

  registerConsoleViewMetadata(Object.fromEntries(defs.map((d) => [d.key, d.meta])))
  registerConsoleView(Object.fromEntries(defs.map((d) => [d.key, d.loader])))
}
