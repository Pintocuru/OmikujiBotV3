// src/register/define/defineGameScript.ts
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
import type { GameScriptKey } from '@/types/OmikujiData'
import type { GameScriptMeta } from '@/games/types'
import { registerGameScript, type GameScriptLoader } from '@/games/gameScriptRegistry'
import { registerGameScriptMetas } from '@/games/gameScriptMeta'
import { registerGameScriptMetadata } from '@/maps/games/GameScriptMap'

/**
 * ゲームスクリプト 1 本ぶんの登録情報(1 スクリプト = 1 定義)。
 * 各スクリプトのフォルダに definition.ts として置き、register 側の一覧に足す。
 */
export type GameScriptDefinition = {
  /** スクリプトのキー(scriptKey) */
  key: GameScriptKey
  /** 実行本体の loader */
  loader: GameScriptLoader
  /** エディターに出す説明など */
  meta: GameScriptMeta
  /** エディターで使うアイコン */
  icon: LucideIconName
  /** 解説ページとバナー画像の URL。ないときは省略(空文字になる) */
  link?: { url: string; banner: string }
}

/** 型推論のためのヘルパー(実体は恒等関数) */
export const defineGameScript = (def: GameScriptDefinition): GameScriptDefinition => def

/** 定義をまとめて登録する(loader・meta・アイコン・リンクを同時に登録するので、片方だけの登録漏れが起きない) */
export const registerGameScriptDefinitions = (defs: readonly GameScriptDefinition[]) => {
  const seen = new Set<string>()
  for (const { key } of defs) {
    if (seen.has(key)) throw new Error(`ゲームスクリプトの定義が重複しています: ${key}`)
    seen.add(key)
  }

  registerGameScript(Object.fromEntries(defs.map((d) => [d.key, d.loader])))
  registerGameScriptMetas(Object.fromEntries(defs.map((d) => [d.key, d.meta])))
  registerGameScriptMetadata(
    Object.fromEntries(defs.map((d) => [d.key, d.icon])),
    Object.fromEntries(defs.map((d) => [d.key, d.link ?? { url: '', banner: '' }]))
  )
}
