// src/generator/scripts/trigger/checkers/TriggerHelpers.ts
import { CountComparisonCondition, GiftTierType, giftTierRanges } from '@/types/engine'

/**
 * ギフトの金額の段階(YouTube基準)。有料ギフトの金額に対して使う
 */
export const getGiftTier = (price: number): GiftTierType => {
  let tier: GiftTierType = giftTierRanges[0].key
  for (const { key, min } of giftTierRanges) {
    if (price >= min) tier = key
  }
  return tier
}

/**
 * 数値比較ヘルパー関数
 */
export function compareValue(current: number, count: { comparison: CountComparisonCondition; value: number }): boolean {
  switch (count.comparison) {
    case 'lowerBound':
      return current >= count.value
    case 'upperBound':
      return current <= count.value
    case 'equal':
      return current === count.value
    case 'loop':
      return current % count.value === 0
    default:
      // 未知の比較 (新しいデータを古い版で読んだときなど) は、他の条件と同じく満たさない扱いにする
      return false
  }
}
