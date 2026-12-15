// src/games/scripts/game/GouseiSuika/params.ts
import { z } from 'zod'

/**
 * params
 * mode は保存される識別子(英字)。表示名は言語ごとに messages.ts / エディターの i18n で引く
 */
export const suika = ['watermelon', 'pumpkin', 'whale'] as const
export type GameMode = (typeof suika)[number]
export const DEFAULT_MODE: GameMode = 'watermelon'
export const life = 3

// 旧形式(日本語)の値は読み替える。server/presets の既存プリセット(mode=カボチャ など)のため
const LEGACY_MODES: Record<string, GameMode> = { スイカ: 'watermelon', カボチャ: 'pumpkin', クジラ: 'whale' }

export const GameParamsSchema = z.object({
  mode: z
    .preprocess((v) => (typeof v === 'string' ? (LEGACY_MODES[v] ?? v) : v), z.enum(suika))
    .default(DEFAULT_MODE)
    .catch(DEFAULT_MODE),
  life: z.coerce.number().min(1).max(99).default(life).catch(life),
})
export type GameParams = z.infer<typeof GameParamsSchema>
