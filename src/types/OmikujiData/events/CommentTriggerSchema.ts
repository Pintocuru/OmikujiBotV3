// src/types/OmikujiData/events/CommentTriggerSchema.ts
import { z } from 'zod'
import { normalizedArray } from '@/types/core/ParsedDefault'
import {
  AccessConditionValueSchema,
  CountConditionSchema,
  SyokenConditionValueSchema,
  GiftConditionValueSchema,
  GiftKindValueSchema,
  removedGiftConditions,
  type TriggerConditionType,
} from '@/types/engine'

/** 時間帯条件(開始時刻を含み、終了時刻を含まない) */
export const TriggerTimeRangeSchema = z
  .object({
    start: z.number().int().min(0).max(23).catch(5),
    end: z.number().int().min(0).max(23).catch(10),
  })
  .catch({ start: 5, end: 10 })
export type TriggerTimeRangeType = z.infer<typeof TriggerTimeRangeSchema>

/**
 * Comment Trigger(コメントイベントとみくじアイテムの条件)
 * - 条件の名前は全体の triggerConditions(engine/trigger)のいずれか
 */
export const commentTriggerConditions = [
  'comment',
  'access',
  'gift',
  'username',
  'syoken',
  'count',
  'expression',
  'server',
  'timeRange',
] as const satisfies readonly TriggerConditionType[]
export type CommentTriggerCondition = (typeof commentTriggerConditions)[number]
/** 保存データの conditions(string[])から、この版で扱える条件かどうかを判定する */
export const isCommentTriggerCondition = (value: string): value is CommentTriggerCondition =>
  (commentTriggerConditions as readonly string[]).includes(value)

/**
 * コメント条件のフィールド
 * category は ParseIssues の分類名。配列は不正な要素だけ除外して記録する
 */
export const commentConditionFields = (category: string) => ({
  usernames: normalizedArray(z.string(), `${category}.usernames`),
  access: normalizedArray(AccessConditionValueSchema, `${category}.access`),
  gift: normalizedArray(GiftConditionValueSchema, `${category}.gift`, removedGiftConditions), // 金額の段階(有料ギフトにだけ効く)
  giftKinds: normalizedArray(GiftKindValueSchema, `${category}.giftKinds`), // ギフトの種類(空 = 種類を問わない)
  comment: normalizedArray(z.string(), `${category}.comment`), // コメント内容のパターン
  expression: z.string().catch(''),
  syoken: normalizedArray(SyokenConditionValueSchema, `${category}.syoken`),
  count: CountConditionSchema.catch(() => CountConditionSchema.parse({})),
  server: z.boolean().default(true).catch(true), // サーバー接続条件の向き(true: 接続中のみ / false: 未接続のみ)
})

export const CommentTriggerSchema = z.object({
  // 未知の条件も文字列のまま残す(判定側 checkAllTriggers が「満たさない」扱いにする)。
  // enum にすると、1つ未知の値があるだけで配列ごと [] になり、全員に発火してしまう
  conditions: z.array(z.string()).catch([]),
  ...commentConditionFields('events.comments.trigger'),
  timeRange: TriggerTimeRangeSchema,
})
export type CommentTriggerType = z.infer<typeof CommentTriggerSchema>
