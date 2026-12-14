// src/types/engine/trigger/TriggerCondition.ts
import { z } from 'zod'

/**
 * トリガーの種類
 */
export const triggerConditions = [
  'comment',
  'syoken',
  'access',
  'gift',
  'count',
  'server',
  'serverOffline',
  'username',
  'timeRange',
  'expression',
] as const

// キーの型
export const TriggerConditionSchema = z.enum(triggerConditions)
export type TriggerConditionType = z.infer<typeof TriggerConditionSchema>
