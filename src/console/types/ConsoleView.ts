// src/console/types/ConsoleView.ts
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

/** 画面のカテゴリ。フォルダ分けに使う (control: 配信中の操作 / log: 記録・閲覧 / game: ブラウザゲーム) */
export type ConsoleViewCategory = 'control' | 'log' | 'game'

/** 画面の起動方式
 * - embedded: LiveConsole のタブとして、同じページに表示する
 * - window: タブを押すと別ウィンドウ(window.open)で開く。OBS でウィンドウをキャプチャするゲーム向け
 */
export type ConsoleViewLaunch = 'embedded' | 'window'

/** 画面の表示名・アイコン・カテゴリ・起動方式 */
export type ConsoleViewMeta = {
  /** 未翻訳時の表示名 */
  label: string
  /** Console i18n の翻訳キー。未指定なら label を使う */
  labelKey?: string
  icon: LucideIconName
  category: ConsoleViewCategory
  launch: ConsoleViewLaunch
  windowSize?: { width: number; height: number }
}
