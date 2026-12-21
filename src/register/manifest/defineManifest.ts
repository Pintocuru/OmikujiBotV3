// src/register/manifest/defineManifest.ts
import type { LayoutDefinition } from '@/register/define/defineLayout'
import type { GameScriptDefinition } from '@/register/define/defineGameScript'
import type { UiKind } from '@/types/OmikujiData'

/**
 * パッケージ 1 つぶんの「何を使うか」の定義(ここに書いたものだけが登録・同梱される)。
 */
export type Manifest = {
  // レイアウト Dev など、複数必要な場合もあるので配列になっている
  layouts: readonly [LayoutDefinition, ...LayoutDefinition[]]
  // ゲームスクリプト
  games?: readonly GameScriptDefinition[]
  /**
   * 使う UI 内コンポーネントのセットを UI kind ごとに明示する。
   * セットを持つ UI を使う場合、その UI の選択を省略できない。セットを持たない UI は指定不要。
   * セット選択が不要なパッケージも空オブジェクトを指定する。
   */
  componentSets: { readonly [kind: string]: readonly string[] }
  /**
   * 表示せず、わんコメへの投稿・読み上げだけに使う UI kind。
   * - その UI 宛ての message step は、表示部品が無くてもデータ不一致にしない(投稿は uiKey を見ないため)
   * - レイアウトの uis / componentSets にも書くのは矛盾(表示するならそちらだけに書く)
   * - ui.settings にその UI の設定がある場合は、従来どおり不一致として扱う
   */
  postOnlyUis?: readonly UiKind[]
}

/** 型推論のためのヘルパー(実体は恒等関数。レイアウトキーのリテラル型を保つ) */
export const defineManifest = <M extends Manifest>(manifest: M): M => manifest

/** マニフェストが持つレイアウトキーの型 */
export type LayoutKeyOf<M extends Manifest> = M['layouts'][number]['key']
