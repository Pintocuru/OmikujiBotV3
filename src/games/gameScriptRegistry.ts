// src/games/gameScriptRegistry.ts
import type { ScriptClass } from '@/games/types'
import { GameScriptKey } from '@/types/OmikujiData'

export type GameScriptLoader = () => Promise<{ default: ScriptClass }>

const loaders: Partial<Record<GameScriptKey, GameScriptLoader>> = {}

export const registerGameScript = (map: Partial<Record<GameScriptKey, GameScriptLoader>>) => Object.assign(loaders, map)

export const getGameScriptLoader = (key: GameScriptKey) => (Object.hasOwn(loaders, key) ? loaders[key] : undefined)

// 登録済みのキーだけ
export const getRegisteredGameScriptKeys = (): GameScriptKey[] => Object.keys(loaders) as GameScriptKey[]
