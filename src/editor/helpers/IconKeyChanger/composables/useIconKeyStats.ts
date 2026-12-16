// src/editor/helpers/IconKeyChanger/composables/useIconKeyStats.ts
import { computed, ComputedRef } from 'vue'
import type { ScenarioType } from '@/types/OmikujiData'
import { getScenarioSteps } from '@/editor/helpers/shared/scenarioSteps'
import { toCompositeKey } from '../compositeKey'
import { useScenarioStepIconKeys, type IconKeyPair } from './useScenarioStepIconKeys'

/**
 * iconKey使用状況の統計情報を提供
 */
export function useIconKeyStats(scenarios: ComputedRef<ScenarioType[]>) {
  const { extractInvalidIconKeyPairs, countIconKeyUsage } = useScenarioStepIconKeys()

  // シナリオごとのステップ配列
  const stepGroups = computed(() => scenarios.value.map(getScenarioSteps))

  /**
   * 不正な { characterKey, iconKey } ペアの一覧（重複なし）
   */
  const invalidIconKeyPairs = computed(() => {
    const seen = new Set<string>()
    const pairs: IconKeyPair[] = []

    stepGroups.value.forEach((steps) => {
      extractInvalidIconKeyPairs(steps).forEach((pair) => {
        const key = toCompositeKey(pair.characterKey, pair.iconKey)
        if (!seen.has(key)) {
          seen.add(key)
          pairs.push(pair)
        }
      })
    })

    return pairs
  })

  /**
   * 各 (characterKey, iconKey) の使用箇所数(キーは toCompositeKey の複合キー)
   */
  const iconKeyUsageCount = computed(() => {
    const counts: Record<string, number> = {}

    stepGroups.value.forEach((steps) => {
      Object.entries(countIconKeyUsage(steps)).forEach(([key, count]) => {
        counts[key] = (counts[key] || 0) + count
      })
    })

    return counts
  })

  /**
   * 不正iconKeyが存在するか
   */
  const hasInvalidIconKeys = computed(() => invalidIconKeyPairs.value.length > 0)

  /**
   * 不正iconKeyの件数
   */
  const invalidIconKeyCount = computed(() => invalidIconKeyPairs.value.length)

  return {
    invalidIconKeyPairs,
    iconKeyUsageCount,
    hasInvalidIconKeys,
    invalidIconKeyCount,
  }
}
