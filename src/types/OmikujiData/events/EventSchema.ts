// src/types/OmikujiData/events/EventSchema.ts
import { z } from 'zod'
import { CommentTriggerSchema } from '@/types/OmikujiData/events/CommentTriggerSchema'
import { ServiceTriggerSchema } from '@/types/OmikujiData/events/ServiceTriggerSchema'
import { normalizedObject } from '@/types/core/ParsedDefault'
import { ReactionTriggerSchema } from '@/types/OmikujiData/events/ReactionTriggerSchema'
import { PadTriggerSchema } from '@/types/OmikujiData/events/PadTriggerSchema'
import { SurveyTriggerSchema } from '@/types/OmikujiData/events/SurveyTriggerSchema'
import { PlatformEventsTriggerSchema } from '@/types/OmikujiData/events/PlatformEventsTriggerSchema'
import { WaitingListTriggerSchema } from '@/types/OmikujiData/events/WaitingListTriggerSchema'
import { SetListTriggerSchema } from '@/types/OmikujiData/events/SetListTriggerSchema'
import { SpreadsheetsTriggerSchema } from '@/types/OmikujiData/events/SpreadsheetsTriggerSchema'
import { EventRecordSchema } from '@/types/core'

/**
 * イベントの接続先。null は未接続
 * cooldownSeconds はシナリオ直接接続のときだけ持つ
 */
export const EventDestinationSchema = z
  .discriminatedUnion('kind', [
    z.object({ kind: z.literal('mikuji'), key: z.string() }),
    z.object({ kind: z.literal('scenario'), key: z.string(), cooldownSeconds: z.number().optional().catch(undefined) }),
  ])
  .nullable()
  .default(null)
  .catch(null)
export type EventDestinationType = z.infer<typeof EventDestinationSchema>

/**
 * Events 共通部分のスキーマ
 */
export const BaseEventSchema = EventRecordSchema.extend({
  destination: EventDestinationSchema,
})
export type BaseEventType = z.infer<typeof BaseEventSchema>

/**
 * comments スキーマ
 */
export const CommentEventSchema = BaseEventSchema.extend({
  kind: z.literal('comments').default('comments'),
  trigger: normalizedObject(CommentTriggerSchema, 'events.comments.trigger'),
})
export type CommentEventType = z.infer<typeof CommentEventSchema>

/**
 * タイマーのモード
 * - interval: 一定間隔 / onStart: 開始時に1回 / range: ランジ(最短〜最長のランダム間隔)
 */
export const timerModes = ['interval', 'onStart', 'range'] as const
export type TimerModeType = (typeof timerModes)[number]

/**
 * timers スキーマ
 */
export const TimerEventSchema = BaseEventSchema.extend({
  kind: z.literal('timers').default('timers'), // イベントタイプ（タイマー）
  mode: z.enum(timerModes).default('interval'),

  // 間隔時間（秒）
  intervalSeconds: z
    .number()
    .min(30)
    .max(60 * 60)
    .default(60 * 5)
    .catch(60 * 5),
  isBaseZero: z.boolean().default(false).catch(false), // 0時0分を基準にするか (range では無視)

  // ランジ (mode === 'range' のとき使用)。0.5秒刻み、最大60秒
  // 大小関係 (min > max) はスキーマでは見ず、TimerProcessor 側で入れ替えて扱う
  rangeMinSeconds: z.number().min(1).max(60).multipleOf(0.5).default(5).catch(5),
  rangeMaxSeconds: z.number().min(1).max(60).multipleOf(0.5).default(60).catch(60),

  // 動作条件 (評価ブロック)。空なら条件なし = 常に動作。全モード共通
  expression: z.string().default('').catch(''),
})
export type TimerEventType = z.infer<typeof TimerEventSchema>

/**
 * Services スキーマ
 */
const ServiceEventBaseSchema = BaseEventSchema.extend({
  kind: z.literal('services').default('services'),
  trigger: normalizedObject(ServiceTriggerSchema, 'events.services.trigger'),
})

/**
 * 読めない条件を「変化したら発火」に戻したまま動かすと誤発火するので、イベントを無効化して再設定してもらう。
 * trigger が無いデータは、初期値のまま有効にする。
 */
export const ServiceEventSchema = z.preprocess((raw) => {
  if (!raw || typeof raw !== 'object') return raw
  const event = raw as Record<string, unknown>
  if (event.trigger === undefined || ServiceTriggerSchema.safeParse(event.trigger).success) return raw
  return { ...event, isEnabled: false }
}, ServiceEventBaseSchema)
export type ServiceEventType = z.infer<typeof ServiceEventSchema>

/**
 * reaction スキーマ
 */
const ReactionEventBaseSchema = BaseEventSchema.extend({
  // 旧データは 'reaction' (単数) だった。catch で 'reactions' に直して読む
  kind: z.literal('reactions').default('reactions').catch('reactions'),
  trigger: normalizedObject(ReactionTriggerSchema, 'events.reactions.trigger'),
})

const legacyBurstComparisons = new Set(['burstReach', 'burstSustain', 'burstDrop'])

/**
 * 旧レベル条件は意味の違う新条件へ変換せず、イベントを無効化して再設定してもらう。
 * trigger は新条件の初期値に寄せ、配信者が秒数・回数を設定し直せる形にする。
 */
export const ReactionEventSchema = z.preprocess((raw) => {
  if (!raw || typeof raw !== 'object') return raw
  const event = raw as Record<string, unknown>
  const trigger = event.trigger
  if (!trigger || typeof trigger !== 'object') return raw
  const comparison = (trigger as Record<string, unknown>).comparison
  if (typeof comparison !== 'string' || !legacyBurstComparisons.has(comparison)) return raw
  return {
    ...event,
    isEnabled: false,
    trigger: {
      ...(trigger as Record<string, unknown>),
      comparison: 'windowReach',
      value: 50,
      windowSeconds: 10,
    },
  }
}, ReactionEventBaseSchema)
export type ReactionEventType = z.infer<typeof ReactionEventSchema>

/**
 * surveys スキーマ (アンケートの開始・募集中・終了)
 */
export const SurveyEventSchema = BaseEventSchema.extend({
  kind: z.literal('surveys').default('surveys'),
  trigger: normalizedObject(SurveyTriggerSchema, 'events.surveys.trigger'),
})
export type SurveyEventType = z.infer<typeof SurveyEventSchema>

/**
 * platformEvents スキーマ (プラットフォームイベント)
 */
export const PlatformEventsEventSchema = BaseEventSchema.extend({
  kind: z.literal('platformEvents').default('platformEvents'),
  trigger: normalizedObject(PlatformEventsTriggerSchema, 'events.platformEvents.trigger'),
})
export type PlatformEventsEventType = z.infer<typeof PlatformEventsEventSchema>

/**
 * waitingList スキーマ (参加待ちイベント)
 */
export const WaitingListEventSchema = BaseEventSchema.extend({
  kind: z.literal('waitingList').default('waitingList'),
  trigger: normalizedObject(WaitingListTriggerSchema, 'events.waitingList.trigger'),
})
export type WaitingListEventType = z.infer<typeof WaitingListEventSchema>

/**
 * setList スキーマ (セットリストイベント)
 */
export const SetListEventSchema = BaseEventSchema.extend({
  kind: z.literal('setList').default('setList'),
  trigger: normalizedObject(SetListTriggerSchema, 'events.setList.trigger'),
})
export type SetListEventType = z.infer<typeof SetListEventSchema>

/**
 * spreadsheets スキーマ (スプレッドシートイベント)
 */
export const SpreadsheetsEventSchema = BaseEventSchema.extend({
  kind: z.literal('spreadsheets').default('spreadsheets'),
  trigger: normalizedObject(SpreadsheetsTriggerSchema, 'events.spreadsheets.trigger'),
})
export type SpreadsheetsEventType = z.infer<typeof SpreadsheetsEventSchema>

/**
 * pads スキーマ (ポン出し: LiveConsole のボタンが押されたとき)
 */
export const PadEventSchema = BaseEventSchema.extend({
  kind: z.literal('pads').default('pads'),
  trigger: normalizedObject(PadTriggerSchema, 'events.pads.trigger'),
})
export type PadEventType = z.infer<typeof PadEventSchema>

/**
 * 型
 */
export type EventType =
  | CommentEventType
  | TimerEventType
  | ServiceEventType
  | ReactionEventType
  | SurveyEventType
  | PlatformEventsEventType
  | WaitingListEventType
  | SetListEventType
  | SpreadsheetsEventType
  | PadEventType
