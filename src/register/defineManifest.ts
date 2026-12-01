// src/register/defineManifest.ts
import type { LayoutDefinition } from '@/register/defineLayout'
import type { GameScriptDefinition } from '@/register/defineGameScript'
import type { ConsoleViewDefinition } from '@/register/defineConsoleView'

/**
 * パッケージ 1 つぶんの「何を使うか」の定義(ここに書いたものだけが登録・同梱される)。
 */
export type Manifest = {
  /** 使うレイアウト(必須)。複数レイアウトを持つパッケージも、ここに並べる */
  layouts: readonly [LayoutDefinition, ...LayoutDefinition[]]
  /** 使うゲームスクリプト */
  games?: readonly GameScriptDefinition[]
  /** 使うコンソール画面(タブの並び順は、この配列の並び順) */
  consoleViews?: readonly ConsoleViewDefinition[]
}

/** 型推論のためのヘルパー(実体は恒等関数。レイアウトキーのリテラル型を保つ) */
export const defineManifest = <M extends Manifest>(manifest: M): M => manifest

/** マニフェストが持つレイアウトキーの型 */
export type LayoutKeyOf<M extends Manifest> = M['layouts'][number]['key']
