// src/types/OmikujiData/events/SetListTriggerSchema.ts
import { z } from 'zod'
import { normalizedArray } from '@/types/core/ParsedDefault'

/** セットリストのタイミング */
export const setListTimings = ['request', 'completed'] as const

export const SetListTimingSchema = z.enum(setListTimings)
export type SetListTimingType = z.infer<typeof SetListTimingSchema>

export const SetListTriggerSchema = z.object({
  timings: normalizedArray(SetListTimingSchema, 'events.setList.trigger.timings'), // 空配列は対象なし
})
export type SetListTriggerType = z.infer<typeof SetListTriggerSchema>
