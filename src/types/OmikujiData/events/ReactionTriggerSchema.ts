// src/types/OmikujiData/events/ReactionTriggerSchema.ts
import { z } from 'zod'
import { normalizedArray } from '@/types/core/ParsedDefault'

/**
 * YouTubeリアクションの種類
 */
export const youtubeReactionKeys = ['heart', 'smile', 'celebrate', 'surprise', 'praise'] as const

// スキーマと型
export const YoutubeReactionSchema = z.enum(youtubeReactionKeys)
export type YoutubeReactionType = z.infer<typeof YoutubeReactionSchema>

/**
 * リアクションのキー(現在は YouTube のみ。プラットフォームが増えたらここで束ねる)
 */
export const reactionKeys = youtubeReactionKeys
export type ReactionKeyType = YoutubeReactionType

/**
 * 比較条件の種類(Reaction)
 */
export const reactionConditions = ['milestone', 'equal', 'windowReach'] as const

// スキーマと型の定義
export const ReactionConditionSchema = z.enum(reactionConditions)
export type ReactionConditionType = z.infer<typeof ReactionConditionSchema>

/**
 * ReactionTrigger
 * 現在はYoutubeのみを対象としている
 */
export const ReactionTriggerSchema = z.object({
  platform: z.enum(['youtube']).default('youtube'),
  reactions: normalizedArray(YoutubeReactionSchema, 'events.reactions.trigger.reactions'), // 押された対象(空配列は対象なし)
  comparison: ReactionConditionSchema.default('milestone').catch('milestone'), // 条件種別
  value: z.number().int().min(0).default(1).catch(1), // 閾値（windowReach: 直近windowSeconds秒でこの回数以上）
  windowSeconds: z.number().int().min(1).max(600).default(10).catch(10), // windowReach で使用する直近の秒数
})
export type ReactionTriggerType = z.infer<typeof ReactionTriggerSchema>
