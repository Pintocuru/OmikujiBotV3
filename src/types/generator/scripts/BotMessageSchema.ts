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
 * BotMessageSchema(唯一のメッセージ型)
 * - uiKey: editor が投稿フォームを選ぶ / どの UI が受け取るかを決める (必須)
 * - slots が無い = 旧 empty (処理済みの目印)
 */
export const BotMessageSchema = BotMessageBaseSchema.extend({
  uiKey: UiKindSchema,
  user: UserNameSchema.optional(),
  name: z.string().nullable().optional(), // キャラクターの表示名
  characterKey: z.string().optional(), // 空文字はキャラなし
  iconKey: z.string().optional(),
  slots: BotMessageSlotsSchema.optional(),
  displaySeconds: z.number().min(0).max(60).nullable().optional(), // null は無期限
})
export type BotMessageType = z.infer<typeof BotMessageSchema>

/** 本文(slots.message)を表示する UI が受け取る型 */
export type BotMessageTextType = BotMessageType & { slots: BotMessageSlotsType & { message: string } }
