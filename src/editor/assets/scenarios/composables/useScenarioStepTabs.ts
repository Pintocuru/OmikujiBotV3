// src/editor/assets/scenarios/composables/useScenarioStepTabs.ts
import { computed, Ref, ref, watch } from 'vue'
import {
  ScenarioStepRecordType,
  ScenarioStepType,
  ScenarioStepWithIdType,
  sortedStepsFromRecord,
} from '@/types/OmikujiData/'
import { generateId } from '@/types/core'
import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
import { createDefaultStep } from '../components/items/createDefaultStep'
import { useLayoutUiKinds } from './useLayoutUiKinds'

export function useScenarioStepTabs(
  steps: Ref<ScenarioStepRecordType>,
  onUpdate: (steps: ScenarioStepRecordType) => void
) {
  const { characterArray } = useCharacterLookup()
  const { defaultUiKind } = useLayoutUiKinds()

  // 表示順(delaySeconds 昇順)。保存順には依存しない
  const sortedSteps = computed(() => sortedStepsFromRecord(steps.value))

  // アクティブなタブの step id。null は「ステップが0件」を表す
  const activeTab = ref<string | null>(sortedSteps.value[0]?.id ?? null)

  // 現在選択されているステップ
  const currentStep = computed<ScenarioStepWithIdType | null>(() =>
    activeTab.value !== null ? (steps.value[activeTab.value] ?? null) : null
  )

  // タブの切り替え（閉じる概念はなし。常に開いたまま）
  const setActiveTab = (id: string) => {
    if (id in steps.value) activeTab.value = id
  }

  // 指定した id のステップを差し替える(id は引数のものを正とする。子コンポーネントが id を落としても保たれる)
  const replaceStep = (id: string, step: ScenarioStepType) => {
    if (!(id in steps.value)) return
    onUpdate({ ...steps.value, [id]: { ...step, id } })
  }

  const updateCurrentStep = (updatedStep: ScenarioStepType) => {
    if (activeTab.value !== null) replaceStep(activeTab.value, updatedStep)
  }

  const addNewStep = () => {
    const id = generateId()
    const delaySeconds =
      sortedSteps.value.length > 0 ? Math.max(...sortedSteps.value.map((step) => step.delaySeconds)) + 1 : 0
    const newStep = createDefaultStep('message', delaySeconds, characterArray.value[0]?.key ?? '', defaultUiKind.value)
    onUpdate({ ...steps.value, [id]: { ...newStep, id } })
    activeTab.value = id
  }

  const duplicateStep = (id: string) => {
    const source = steps.value[id]
    if (!source) return
    const newId = generateId()
    onUpdate({ ...steps.value, [newId]: { ...source, id: newId, delaySeconds: source.delaySeconds + 0.5 } })
    activeTab.value = newId
  }

  const removeStep = (id: string) => {
    if (!(id in steps.value)) return
    const before = sortedSteps.value
    const index = before.findIndex((step) => step.id === id)
    const next = { ...steps.value }
    delete next[id]
    onUpdate(next)

    if (activeTab.value !== id) return
    // 削除したタブを選択していた → 表示順で同じ位置 or 末尾に寄せる
    const remaining = before.filter((step) => step.id !== id)
    activeTab.value = remaining.length === 0 ? null : remaining[Math.min(index, remaining.length - 1)].id
  }

  // 選択中の id が存在しなくなったら補正する(シナリオ切替・貼り付け上書き・0件→1件以上)
  watch(
    steps,
    (record) => {
      if (activeTab.value !== null && activeTab.value in record) return
      activeTab.value = sortedStepsFromRecord(record)[0]?.id ?? null
    },
    { immediate: true }
  )

  return {
    activeTab,
    currentStep,
    setActiveTab,
    replaceStep,
    updateCurrentStep,
    addNewStep,
    duplicateStep,
    removeStep,
  }
}
