// src/editor/helpers/KeyEditor/keyUpdateReferences.ts
import type { ScenarioStepRecordType, ScenarioStepWithIdType, WeightValuesArrayType } from '@/types/OmikujiData/'
import { eventCategory, mapScenarioStepTexts, scenarioStepTexts } from '@/types/OmikujiData/'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { useGetEventData } from '@/editor/stores/useGetEventData'
import { useGetAssetData } from '@/editor/stores/useGetAssetData'

type StepUpdater = (step: ScenarioStepWithIdType) => ScenarioStepWithIdType
type WeightValueItem = WeightValuesArrayType[number] // string | { weight, content }

const contentOf = (item: WeightValueItem): string => (typeof item === 'string' ? item : item.content)

// 元の形（string / object）を保ったまま content を差し替える
const withContent = (item: WeightValueItem, content: string): WeightValueItem =>
  typeof item === 'string' ? content : { ...item, content }

// map して、1つでも参照が変わっていれば新配列、変化なしなら null を返す
const mapIfChanged = <T>(items: readonly T[], fn: (item: T) => T): T[] | null => {
  const mapped = items.map(fn)
  return mapped.some((item, i) => item !== items[i]) ? mapped : null
}

// steps(Record)を map して、1つでも参照が変わっていれば新しい Record、変化なしなら null を返す(キーの順序は保つ)
const mapStepRecordIfChanged = (record: ScenarioStepRecordType, fn: StepUpdater): ScenarioStepRecordType | null => {
  let changed = false
  const next: ScenarioStepRecordType = {}
  for (const [id, step] of Object.entries(record)) {
    const mapped = fn(step)
    if (mapped !== step) changed = true
    next[id] = mapped
  }
  return changed ? next : null
}

const replaceAll = (text: string, from: string, to: string): string => text.split(from).join(to)

/**
 * scenarios（Scenario）の steps 更新
 */
function updateScenarioAssetSteps(updateFn: StepUpdater): void {
  const { updateAsset } = useOmikujiStore()
  const { getAssets } = useGetAssetData()

  Object.values(getAssets('scenarios')).forEach((scenario) => {
    const steps = mapStepRecordIfChanged(scenario.steps, updateFn)
    if (steps) updateAsset('scenarios', scenario.key, { steps: steps })
  })
}

// steps を持つ全カテゴリへ適用
function updateAllSteps(updateFn: StepUpdater): void {
  updateScenarioAssetSteps(updateFn)
}

/**
 * mikuji 参照の更新（events の接続先）
 */
export function updateMikujiReferences(oldKey: string, newKey: string): void {
  const { updateEvent } = useOmikujiStore()
  const { getEvents } = useGetEventData()

  eventCategory.forEach((category) => {
    getEvents(category).forEach((event) => {
      const { destination } = event
      if (destination?.kind === 'mikuji' && destination.key === oldKey)
        updateEvent(category, event.id, { destination: { ...destination, key: newKey } })
    })
  })
}

/**
 * キャラクター参照の更新（message / post が characterKey を持つ）
 */
export function updateCharacterReferences(oldKey: string, newKey: string): void {
  updateAllSteps((step) =>
    (step.kind === 'message' || step.kind === 'post') && step.characterKey === oldKey
      ? { ...step, characterKey: newKey }
      : step
  )
}

/**
 * プレースホルダー参照の更新
 */
export function updatePlaceholderReferences(oldKey: string, newKey: string): void {
  const { updateAsset } = useOmikujiStore()
  const { getAssets } = useGetAssetData()
  const oldPlaceholder = `<<${oldKey}>>`
  const newPlaceholder = `<<${newKey}>>`

  // プレースホルダー自身の内容
  Object.values(getAssets('placeholders')).forEach((placeholder) => {
    const values = mapIfChanged(placeholder.values, (item) =>
      contentOf(item).includes(oldPlaceholder)
        ? withContent(item, replaceAll(contentOf(item), oldPlaceholder, newPlaceholder))
        : item
    )
    if (values) updateAsset('placeholders', placeholder.key, { values })
  })

  // steps 内の参照（message step は slots、post / variable は message）
  updateAllSteps((step) => {
    if (!scenarioStepTexts(step).some((text) => text.includes(oldPlaceholder))) return step
    return mapScenarioStepTexts(step, (text) => replaceAll(text, oldPlaceholder, newPlaceholder))
  })
}

/**
 * みくじアイテム(kind: 'scenario')の scenarioKey 更新
 */
function updateMikujiStepKeys(oldKey: string, newKey: string): void {
  const { updateAsset } = useOmikujiStore()
  const { getAssets } = useGetAssetData()

  Object.values(getAssets('mikuji')).forEach((box) => {
    const omikuji = mapIfChanged(box.omikuji, (item) =>
      item.kind === 'scenario' && item.scenarioKey === oldKey ? { ...item, scenarioKey: newKey } : item
    )
    if (omikuji) updateAsset('mikuji', box.key, { omikuji })
  })
}

/**
 * 直接接続イベントの接続先キー更新
 */
function updateEventScenarioKeys(oldKey: string, newKey: string): void {
  const { updateEvent } = useOmikujiStore()
  const { getEvents } = useGetEventData()

  eventCategory.forEach((category) => {
    getEvents(category).forEach((event) => {
      const { destination } = event
      if (destination?.kind === 'scenario' && destination.key === oldKey)
        updateEvent(category, event.id, { destination: { ...destination, key: newKey } })
    })
  })
}

/**
 * scenario（scenarioCall）参照の更新
 */
export function updateScenarioReferences(oldKey: string, newKey: string): void {
  updateMikujiStepKeys(oldKey, newKey)
  updateEventScenarioKeys(oldKey, newKey)
  updateAllSteps((step) => {
    if (step.kind !== 'scenarioCall') return step

    const callKeys = mapIfChanged(step.callKeys, (item) =>
      contentOf(item) === oldKey ? withContent(item, newKey) : item
    )
    return callKeys ? { ...step, callKeys } : step
  })
}
