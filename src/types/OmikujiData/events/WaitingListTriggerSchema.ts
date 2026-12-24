// src/types/OmikujiData/events/WaitingListTriggerSchema.ts
import { z } from 'zod'
import { normalizedArray } from '@/types/core/ParsedDefault'

/** 参加待ちリストのタイミング */
export const waitingListTimings = ['added', 'turn', 'completed', 'pending', 'canceled'] as const

export const WaitingListTimingSchema = z.enum(waitingListTimings)
export type WaitingListTimingType = z.infer<typeof WaitingListTimingSchema>

export const WaitingListTriggerSchema = z.object({
  timings: normalizedArray(WaitingListTimingSchema, 'events.waitingList.trigger.timings'), // 空配列は対象なし
})
export type WaitingListTriggerType = z.infer<typeof WaitingListTriggerSchema>
