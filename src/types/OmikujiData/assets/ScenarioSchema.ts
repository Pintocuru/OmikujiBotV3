// src/types/OmikujiData/assets/ScenarioSchema.ts
import { z } from 'zod'
import { AssetRecordSchema } from '@/types/core'
import { ScenarioStepRecordSchema } from '@/types/OmikujiData/assets/ScenarioStepSchema'

/**
 * Scenario
 */
export const ScenarioSchema = AssetRecordSchema.extend({
  steps: ScenarioStepRecordSchema,
})
export type ScenarioType = z.infer<typeof ScenarioSchema>
