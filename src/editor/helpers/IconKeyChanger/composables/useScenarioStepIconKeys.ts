// src/editor/helpers/IconKeyChanger/composables/useScenarioStepIconKeys.ts
import type { ScenarioStepType } from '@/types/OmikujiData'
import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
import { toCompositeKey } from '../compositeKey'
import { getSelectableIconKeys } from '../selectableIcons'

export type IconKeyPair = { characterKey: string; iconKey: string }

/**
 * ステップ内の iconKey 情報を扱うユーティリティ(マッピングのキーは toCompositeKey の複合キー)
 */
export function useScenarioStepIconKeys() {
  const { getCharacter } = useCharacterLookup()

  /**
   * iconKeyが不正かどうか（キャラに画像が存在しないiconKey）
   * ただし、キャラに画像付きの表情が1つもない場合は、付け替え先がなく
   * 画像なしが正常な状態なので、不正扱いにしない（IconKeyChoices の選択肢と同じ基準）
   */
  const isInvalidIconKey = (characterKey: string, iconKey: string): boolean => {
    if (!characterKey) return false

    const character = getCharacter(characterKey)
    if (!character) return true
    if (getSelectableIconKeys(character).length === 0) return false

    return !(iconKey in character.image)
  }

  /**
   * 不正なiconKeyの { characterKey, iconKey } ペアを抽出
   */
  const extractInvalidIconKeyPairs = (steps: ScenarioStepType[]): IconKeyPair[] => {
    const seen = new Set<string>()
    const pairs: IconKeyPair[] = []

    steps.forEach((step) => {
      if ((step.kind !== 'message' && step.kind !== 'post') || !step.characterKey) return
      if (!isInvalidIconKey(step.characterKey, step.iconKey)) return

      const key = toCompositeKey(step.characterKey, step.iconKey)
      if (!seen.has(key)) {
        seen.add(key)
        pairs.push({ characterKey: step.characterKey, iconKey: step.iconKey })
      }
    })

    return pairs
  }

  /**
   * iconKey使用回数をカウント（キーは toCompositeKey の複合キー）
   */
  const countIconKeyUsage = (steps: ScenarioStepType[]): Record<string, number> => {
    const counts: Record<string, number> = {}

    steps.forEach((step) => {
      if ((step.kind !== 'message' && step.kind !== 'post') || !step.characterKey) return
      const key = toCompositeKey(step.characterKey, step.iconKey)
      counts[key] = (counts[key] || 0) + 1
    })

    return counts
  }

  /**
   * iconKeyマッピングを適用（mappingsのキーは toCompositeKey の複合キー）
   */
  const applyIconKeyMapping = (step: ScenarioStepType, mappings: Record<string, string>): ScenarioStepType => {
    if ((step.kind !== 'message' && step.kind !== 'post') || !step.characterKey) return step
    const newIconKey = mappings[toCompositeKey(step.characterKey, step.iconKey)]
    return newIconKey ? { ...step, iconKey: newIconKey } : step
  }

  return {
    isInvalidIconKey,
    extractInvalidIconKeyPairs,
    countIconKeyUsage,
    applyIconKeyMapping,
  }
}
