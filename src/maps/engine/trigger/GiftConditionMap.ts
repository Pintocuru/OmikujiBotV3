// src/maps/engine/trigger/GiftConditionMap.ts
import { giftTierRanges, type GiftTierType } from '@/types/engine/trigger'

/**
 * ギフト金額帯のUI表示(giftTierRanges から作るので、判定の境界と必ず一致する)
 * 例: '<¥200' / '¥200-499' / '¥20000+'
 */
export const giftConditionMap = Object.fromEntries(
  giftTierRanges.map(({ key, min }, index) => {
    const next = giftTierRanges[index + 1]?.min
    const label = index === 0 ? `<¥${next}` : next === undefined ? `¥${min}+` : `¥${min}-${next - 1}`
    return [key, label]
  })
) as Record<GiftTierType, string>
