// src/games/gameScriptMeta.ts
import type { GameScriptKey } from '@/types/OmikujiData'
import type { GameScriptMeta } from '@/games/types'

/** ゲームスクリプトの meta(各スクリプトの definition.ts が登録する) */
const metas: Partial<Record<GameScriptKey, GameScriptMeta>> = {}

export const getGameScriptMeta = (key: GameScriptKey): GameScriptMeta | undefined => metas[key]

export const registerGameScriptMetas = (entries: Partial<Record<GameScriptKey, GameScriptMeta>>) =>
  Object.assign(metas, entries)
