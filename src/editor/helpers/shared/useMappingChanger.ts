// src/editor/helpers/shared/useMappingChanger.ts
import type { ComputedRef } from 'vue'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import type { ScenarioStepType, ScenarioType } from '@/types/OmikujiData'
import { useMappingModalState } from './useMappingModalState'

/**
 * ステップ1件にマッピングを適用する関数(該当しなければ元のステップをそのまま返す)
 */
export type ApplyStepMapping = (step: ScenarioStepType, mappings: Record<string, string>) => ScenarioStepType

/**
 * 「変更前 → 変更後」のマッピングで、シナリオのステップを一括変更する機能
 * (キャラクター変更・iconKey 変更で共用。モーダルの状態と、変更の実行をまとめて持つ)
 */
export function useMappingChanger(scenarios: ComputedRef<ScenarioType[]>, applyStepMapping: ApplyStepMapping) {
  const omikujiStore = useOmikujiStore()
  const modal = useMappingModalState()

  /**
   * マッピングを全シナリオに適用してアセットを更新
   */
  const applyMappingsToAllScenarios = (mappings: Record<string, string>) => {
    const unique = new Map(scenarios.value.map((scenario) => [scenario.key, scenario]))

    unique.forEach((scenario) => {
      const steps: ScenarioType['steps'] = {}
      Object.entries(scenario.steps).forEach(([id, step]) => {
        steps[id] = { ...applyStepMapping(step, mappings), id: step.id }
      })
      omikujiStore.updateAsset('scenarios', scenario.key, { steps })
    })
  }

  /**
   * 変更を実行してモーダルを閉じる
   */
  const execute = () => {
    if (!modal.hasChanges.value) return
    applyMappingsToAllScenarios(modal.mappings.value)
    modal.closeModal()
  }

  return { ...modal, execute }
}
