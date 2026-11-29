// src/console/maps/ConsoleViewMap.ts
// LiveConsole の画面の定義 (UiKind に当たるもの)。各画面の definition.ts が registerConsoleViewDefinitions で登録する
// 画面を足すときは、definition.ts を作り、src/register/registerConsoleViews.ts の配列に足す
// タブの並び順は、登録した順 (登録されている画面だけが並ぶ)
import type { ConsoleViewCategory, ConsoleViewMeta } from '@/console/types'

export const consoleViewMap: Record<string, ConsoleViewMeta> = {}

export type ConsoleViewKey = string

export const registerConsoleViewMetadata = (metadata: Record<string, ConsoleViewMeta>) =>
  Object.assign(consoleViewMap, metadata)

/** カテゴリの表示名 (開発版のタブのグループ見出し)。グループの並び順は、このマップの並び順 */
export const consoleCategoryMap = {
  control: '配信中の操作',
  log: '記録・閲覧',
  game: 'ゲーム',
} as const satisfies Record<ConsoleViewCategory, string>

/** 画面の定義を、リテラル型ではなく ConsoleViewMeta として取り出す (launch などを比較できるように) */
export const getConsoleViewMeta = (key: ConsoleViewKey): ConsoleViewMeta => consoleViewMap[key]
