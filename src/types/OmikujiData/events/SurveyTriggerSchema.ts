// src/types/OmikujiData/events/SurveyTriggerSchema.ts
import { z } from 'zod'

/**
 * アンケートのタイミング
 * - start: 開始 / update: 募集中 (YouTube のみ) / finish: 終了
 */
export const surveyTimings = ['start', 'update', 'finish'] as const

export const SurveyTimingSchema = z.enum(surveyTimings)
export type SurveyTimingType = z.infer<typeof SurveyTimingSchema>

export const SurveyTriggerSchema = z.object({
  timing: SurveyTimingSchema.default('start').catch('start'),
})
export type SurveyTriggerType = z.infer<typeof SurveyTriggerSchema>
