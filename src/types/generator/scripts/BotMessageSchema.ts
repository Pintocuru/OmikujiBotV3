// src/types/generator/scripts/BotMessageSchema.ts
import { z } from 'zod'
import { UserNameSchema } from '@/types/OmikenComment'
import { UiKindSchema } from '@/types/OmikujiData'
import { BotMessageBaseSchema } from '@/types/generator/scripts/BotMessageBaseSchema'

/**
 * BotMessageSlotsSchema
 * 汎用スロット(名前付き)。使えるキー名は uiKey ごとの一覧 (BotMessageSlotMap.ts) で決める。
 * UI が受け取る時に、用途別の型 (BotMessageRankingSchema など) へコンバートする。
 */
const SlotValueSchema = z.union([z.string(), z.number(), z.boolean()])
export const BotMessageSlotsSchema = z.record(z.string(), SlotValueSchema)
export type BotMessageSlotsType = z.infer<typeof BotMessageSlotsSchema>

/**
 * BotBubbleSchema
 */
const BotBubbleSchema = z.object({
  name: z.string().nullable().default(null),
  message: z.string(),
  characterKey: z.string().default('').catch(''), // 空文字はキャラなし
  iconKey: z.string().default('default').catch('default'),
  displaySeconds: z.number().min(0).max(60).nullable().optional(),
})

/**
 * BotMessageSchema(唯一のメッセージ型)
 * - uiKey: editor が投稿フォームを選ぶ / どの UI が受け取るかを決める (必須)
 * - bubble も slots も無い = 旧 empty (処理済みの目印)
 */
export const BotMessageSchema = BotMessageBaseSchema.extend({
  uiKey: UiKindSchema,
  user: UserNameSchema.optional(),
  // bubble を使わない UI がキャラクター表示に使う(FlashBanner など)
  characterKey: z.string().optional(),
  iconKey: z.string().optional(),
  bubble: BotBubbleSchema.optional(),
  slots: BotMessageSlotsSchema.optional(),
  // bubble を使わない UI の表示秒数(null は無期限。bubble 側の displaySeconds より優先)
  displaySeconds: z.number().min(0).max(60).nullable().optional(),
})
export type BotMessageType = z.infer<typeof BotMessageSchema>

/**
 * BotMessageBubbleSchema
 * bubble を使う UI (commentBubble / toastWidgets など) が受け取る時の型 (bubble 必須に絞ったもの)
 */
export const BotMessageBubbleSchema = BotMessageSchema.extend({
  uiKey: UiKindSchema.default('commentBubble'),
  bubble: BotBubbleSchema,
})
export type BotMessageBubbleType = z.infer<typeof BotMessageBubbleSchema>

export const isBubbleMessage = (msg: BotMessageType): msg is BotMessageBubbleType => !!msg.bubble
