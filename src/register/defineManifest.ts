// src/register/defineManifest.ts
import type { LayoutDefinition } from '@/register/defineLayout'
import type { GameScriptDefinition } from '@/register/defineGameScript'

/**
 * パッケージ 1 つぶんの「何を使うか」の定義(ここに書いたものだけが登録・同梱される)。
 */
export type Manifest = {
  /** 使うレイアウト(必須)。複数レイアウトを持つパッケージも、ここに並べる */
  layouts: readonly [LayoutDefinition, ...LayoutDefinition[]]
  /** 使うゲームスクリプト */
  games?: readonly GameScriptDefinition[]
  /**
   * 使う UI 内コンポーネントの「セット」を、UI kind ごとに選ぶ。省略時は全セット(従来どおり)
   * 例: { commentBubble: ['bubble'] } → フキダシセットだけを登録・同梱する
   * 存在しないセット名は、登録時に例外になる
   */
  componentSets?: { readonly [kind: string]: readonly string[] }
  // コンソール画面は、ここに入れない。配布ビルドはコード分割をしないため、
  // main.ts が import するマニフェストに入れると、コンソールのコードが OBS 配布物に同梱される(startConsole に別に渡す)
}

/** 型推論のためのヘルパー(実体は恒等関数。レイアウトキーのリテラル型を保つ) */
export const defineManifest = <M extends Manifest>(manifest: M): M => manifest

/** マニフェストが持つレイアウトキーの型 */
export type LayoutKeyOf<M extends Manifest> = M['layouts'][number]['key']
