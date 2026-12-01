// src/console/maps/ConsoleViewMap.ts
// LiveConsole の画面定義。各画面の definition.ts が registerConsoleViewDefinitions で登録する。
import type { ConsoleViewCategory, ConsoleViewMeta } from '@/console/types'

export const consoleViewMap: Record<string, ConsoleViewMeta> = {}
export type ConsoleViewKey = string

export const registerConsoleViewMetadata = (metadata: Record<string, ConsoleViewMeta>) =>
  Object.assign(consoleViewMap, metadata)

/** カテゴリの表示名に対応する翻訳キー。並び順はこのマップの順 */
export const consoleCategoryMap = {
  control: 'console.categories.control',
  log: 'console.categories.log',
  game: 'console.categories.game',
} as const satisfies Record<ConsoleViewCategory, string>

export const getConsoleViewMeta = (key: ConsoleViewKey): ConsoleViewMeta => consoleViewMap[key]
