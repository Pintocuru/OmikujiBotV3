// src/register/define/defineLayout.ts
import type { UiLoader } from '@/ui/uiRegistry'
import type { UiRuntimeDefinition } from '@/register/define/defineUi'

/**
 * レイアウト 1 つぶんの定義。
 * レイアウトは「複数の UI を組み合わせた画面」で、UI が 1 つだけのときも 1 UI = 1 レイアウトで定義する。
 * レイアウト → UI の対応表は、uis から導出する(別に書かない)。
 */
export type LayoutDefinition<K extends string = string> = {
  /** レイアウトキー(データの ui.layout に入る値) */
  key: K
  /** エディターでの分類。未指定は本体レイアウトとして扱う */
  category?: string
  /** レイアウトの Vue コンポーネント(lazy loader) */
  loader: UiLoader
  /** このレイアウトで使う UI の配信画面側定義。エディターの定義は含めない */
  uis: readonly UiRuntimeDefinition[]
}

/** 型推論のためのヘルパー(実体は恒等関数。key のリテラル型を保つ) */
export const defineLayout = <K extends string>(def: LayoutDefinition<K>): LayoutDefinition<K> => def
