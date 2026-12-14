// src/maps/engine/trigger/TriggerConditionIcons.ts
import { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
import { TriggerConditionType } from '@/types/engine'

export const triggerConditionIcons: Record<TriggerConditionType, LucideIconName> = {
  comment: 'MessageSquare',
  syoken: 'Sparkles',
  access: 'Shield',
  gift: 'Gift',
  count: 'Hash',
  service: 'Tv',
  server: 'Activity',
  username: 'User',
  timeRange: 'Clock',
  expression: 'Code2',
}
