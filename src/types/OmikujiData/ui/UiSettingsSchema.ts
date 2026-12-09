// src/types/OmikujiData/ui/UiSettingsSchema.ts
import { z } from 'zod'
import { CharacterStageSchema, CommentBubbleSchema, KujibikiPanelSchema } from '@/types/ui/bot'
import { GameRankingSchema } from '@/types/ui/game'
import { CookieCounterSchema } from '@/types/ui/counter'
import { UserCommentSchema } from '@/types/ui/comment'
import { UserBoardSchema } from '@/types/ui/user'

/** Public に残す UI 種別 */
export const knownUiKinds = [
  'characterStage',
  'commentBubble',
  'kujibikiPanel',
  'gameRanking',
  'cookieCounter',
  'userComment',
  'userBoard',
] as const

export type KnownUiKind = (typeof knownUiKinds)[number]
export type UiKind = KnownUiKind | (string & {})
export const uiKinds = knownUiKinds
export const UiKindSchema = z.string()

/** Public に残す UI スキーマ */
const knownUiSchemas = {
  characterStage: CharacterStageSchema,
  commentBubble: CommentBubbleSchema,
  kujibikiPanel: KujibikiPanelSchema,
  gameRanking: GameRankingSchema,
  cookieCounter: CookieCounterSchema,
  userComment: UserCommentSchema,
  userBoard: UserBoardSchema,
} as const

/** UI設定 (未知のキーは loose で通す) */
const UiSettingsShapeSchema = z.object(knownUiSchemas).partial()
export type UiSettingsType = z.infer<typeof UiSettingsShapeSchema> & Record<string, unknown>
export const UiSettingsSchema = UiSettingsShapeSchema.loose()
