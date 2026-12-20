// src/maps/engine/trigger/TriggerConditionIcons.ts
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
import type { TriggerConditionType } from '@/types/engine'

/**
 * トリガー条件の種類のアイコン
 */
export const triggerConditionIcons: Record<TriggerConditionType, LucideIconName> = {
  comment: 'MessageSquare',
  syoken: 'Sparkles',
  access: 'Shield',
  gift: 'Gift',
  count: 'Hash',
  server: 'Activity',
  username: 'User',
  timeRange: 'Clock',
  expression: 'Code2',
}
