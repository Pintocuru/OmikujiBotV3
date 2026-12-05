// src/games/scripts/tool/UserTagRegister/params.ts
import { z } from 'zod'

export const TAG_VALUE_MODES = ['fixed', 'regex'] as const

export const GameParamsSchema = z.object({
  key: z.string().trim().min(1).max(50),
  mode: z.enum(TAG_VALUE_MODES).default('fixed'),
  value: z.string().max(200).default(''),
  pattern: z.string().max(500).default(''),
})
export type GameParams = z.infer<typeof GameParamsSchema>
