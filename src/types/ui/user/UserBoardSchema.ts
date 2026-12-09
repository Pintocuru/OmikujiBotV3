// src/types/ui/user/UserBoardSchema.ts
import { normalizedObject } from '@/types/core'
import { CharacterColorSchema } from '@/types/OmikujiData/assets/CharacterSchema'
import { z } from 'zod'

/** 本体 UserBoard の標準コンポーネントセット */
export const boardComponentSets = {
  standard: ['ranking', 'podium', 'rankingStrip'],
} as const

export type BoardComponentSets = typeof boardComponentSets
export type BoardComponentSet = keyof BoardComponentSets
export type BoardComponentOf<S extends BoardComponentSet> = BoardComponentSets[S][number]
export type BoardComponent = BoardComponentOf<BoardComponentSet>

export const UserBoardCharacterSchema = z.object({
  characterKey: z.string().default('').catch(''),
  iconKey: z.string().default('default').catch('default'),
})
export type UserBoardCharacterType = z.infer<typeof UserBoardCharacterSchema>

export const UserBoardSchema = z.object({
  component: z.string().min(1).default('ranking').catch('ranking'),
  color: normalizedObject(CharacterColorSchema, 'ui.UserBoard.color'),
  limit: z.number().min(1).max(30).default(10).catch(10),
  characters: z.array(UserBoardCharacterSchema).max(8).default([]),
})
export type UserBoardType = z.infer<typeof UserBoardSchema>
