// src/games/shared/gameLocale.ts
import { DEFAULT_GAME_LOCALE, type GameLocaleType } from '@/types/OmikujiData'
import type { GameRunContext } from '@/games/types'

/** 実行コンテキストから配信中に話す言語を決める(省略時は既定の言語) */
export const resolveLocale = (ctx?: GameRunContext): GameLocaleType => ctx?.locale ?? DEFAULT_GAME_LOCALE
