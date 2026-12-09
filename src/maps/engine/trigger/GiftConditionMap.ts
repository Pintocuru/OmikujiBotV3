// src/maps/engine/trigger/GiftConditionMap.ts
import { GiftConditionType } from '@/types/engine/trigger'

/** ギフト金額帯のUI表示(判定境界は TriggerHelpers.getGiftTier と一致させる) */
export const giftConditionMap: Record<Exclude<GiftConditionType, 'all'>, string> = {
  blue: '<¥200',
  lightBlue: '¥200-499',
  green: '¥500-999',
  yellow: '¥1000-1999',
  orange: '¥2000-4999',
  pink: '¥5000-9999',
  red: '¥10000-19999',
  purple: '¥20000+',
}
