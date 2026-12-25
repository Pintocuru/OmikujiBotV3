// src/editor/content/composables/useCharacterTargets.ts
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { getEventTarget, type ScenarioType } from '@/types/OmikujiData'
import { useNavigationStore } from '@/editor/stores/useNavigationStore'
import { useGetAssetData } from '@/editor/stores/useGetAssetData'
import { useGetEventData } from '@/editor/stores/useGetEventData'
import { useReferenceGraph } from '@/editor/helpers/referenceGraph/useReferenceGraph'

/**
 * 選択中のアイテム(Events / Assets)から、使用キャラクターの抽出対象となるシナリオを解決する。
 * イベント / みくじ箱 / シナリオ / プレースホルダーのどこから見ても「関係するシナリオ」の一覧になる。
 */
export const useCharacterTargets = () => {
  const { selectedCategory, selectedItemKey } = storeToRefs(useNavigationStore())
  const { getAsset } = useGetAssetData()
  const { getEvent, isEventCategory } = useGetEventData()
  const { scenariosOfBox, scenariosOfPlaceholder, ancestorPlaceholderKeys, calledScenarios } = useReferenceGraph()

  /** シナリオの key 群をシナリオに変換する(重複と、存在しない key は除く) */
  const toScenarios = (keys: Iterable<string>): ScenarioType[] =>
    [...new Set(keys)].flatMap((scenarioKey) => {
      const scenario = getAsset('scenarios', scenarioKey)
      return scenario ? [scenario] : []
    })

  /** シナリオと、その呼び出し先のシナリオの key */
  const withCalledKeys = (scenarioKey: string): string[] => calledScenarios(scenarioKey).map((called) => called.key)

  /** みくじ箱の steps アイテムが呼ぶシナリオ(呼び出し先も含む) */
  const scenarioKeysFromBox = (boxKey: string): string[] =>
    scenariosOfBox(boxKey).flatMap((scenario) => withCalledKeys(scenario.key))

  /** プレースホルダーを(入れ子の上位も含めて)使っているシナリオと、その呼び出し先 */
  const scenarioKeysFromPlaceholder = (placeholderKey: string): string[] =>
    ancestorPlaceholderKeys(placeholderKey).flatMap((key) =>
      scenariosOfPlaceholder(key).flatMap((scenario) => withCalledKeys(scenario.key))
    )

  const allScenarios = computed<ScenarioType[]>(() => {
    const category = selectedCategory.value
    const key = selectedItemKey.value
    if (!key) return []

    if (isEventCategory(category)) {
      const event = getEvent(category, key)
      if (!event) return []
      const target = getEventTarget(event)
      if (target.kind === 'none') return []
      return toScenarios(target.kind === 'mikuji' ? scenarioKeysFromBox(target.key) : withCalledKeys(target.key))
    }
    if (category === 'mikuji') return toScenarios(scenarioKeysFromBox(key))
    if (category === 'scenarios') return toScenarios(withCalledKeys(key))
    if (category === 'placeholders') return toScenarios(scenarioKeysFromPlaceholder(key))
    return []
  })

  return { allScenarios }
}
