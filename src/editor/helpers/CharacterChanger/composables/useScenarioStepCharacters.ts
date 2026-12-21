// src/editor/helpers/CharacterChanger/composables/useScenarioStepCharacters.ts
import type { ScenarioStepType } from '@/types/OmikujiData'

/**
 * ステップ内のキャラクター情報を扱うユーティリティ
 */
export function useScenarioStepCharacters() {
  /**
   * ステップが参照しているキャラクターキー（message / post / gameScript）
   */
  const getStepCharacterKey = (step: ScenarioStepType): string | null => {
    if (step.kind === 'message' || step.kind === 'post' || step.kind === 'gameScript')
      return step.characterKey.trim() || null
    return null
  }

  /**
   * 使用されているキャラクターキーを抽出
   */
  const extractCharacterKeys = (steps: ScenarioStepType[]): string[] => {
    const keys = new Set<string>()
    steps.forEach((step) => {
      const key = getStepCharacterKey(step)
      if (key) keys.add(key)
    })
    return Array.from(keys).sort()
  }

  /**
   * キャラクター使用箇所数をカウント
   */
  const countCharacterUsage = (steps: ScenarioStepType[]): Record<string, number> => {
    const counts: Record<string, number> = {}
    steps.forEach((step) => {
      const key = getStepCharacterKey(step)
      if (key) counts[key] = (counts[key] || 0) + 1
    })
    return counts
  }

  /**
   * キャラクター未設定(characterKey が空)の message / post / gameScript ステップ数
   */
  const countUnsetCharacterSteps = (steps: ScenarioStepType[]): number =>
    steps.filter(
      (step) =>
        (step.kind === 'message' || step.kind === 'post' || step.kind === 'gameScript') && !step.characterKey.trim()
    ).length

  /**
   * キャラクターマッピングに基づいて ステップを更新
   */
  const applyCharacterMapping = (step: ScenarioStepType, mappings: Record<string, string>): ScenarioStepType => {
    if (step.kind !== 'message' && step.kind !== 'post' && step.kind !== 'gameScript') return step
    const newKey = mappings[step.characterKey || '']
    return newKey ? { ...step, characterKey: newKey } : step
  }

  return {
    extractCharacterKeys,
    countCharacterUsage,
    countUnsetCharacterSteps,
    applyCharacterMapping,
  }
}
