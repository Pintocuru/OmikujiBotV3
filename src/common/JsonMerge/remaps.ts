// src/common/JsonMerge/remaps.ts
import type {
  OmikujiDataType,
  JsonMergeItemType,
  ScenarioStepRecordType,
  ScenarioStepMessageType,
  ScenarioStepGameScriptType,
} from '@/types/OmikujiData/'

/** リマップのルール (JsonMergeItem の characterMap / iconRemaps) */
export type RemapRules = Pick<JsonMergeItemType, 'characterMap' | 'iconRemaps'>

/** リマップで書き換えたステップ数 (プレビュー用) */
export interface RemapHits {
  characters: number
  icons: number
}

/** 元キャラキー → 新キャラキー (対応がなければそのまま) */
function remapCharacterKey(key: string, characterMap: RemapRules['characterMap']): string {
  if (!key || !Object.hasOwn(characterMap, key)) return key
  return characterMap[key] || key
}

/** アイコンキーの置き換えを、配列の順に適用する (元キャラには関係なく適用する) */
function remapIconKey(key: string, iconRemaps: RemapRules['iconRemaps']): string {
  let remapped = key
  for (const { fromKey, toKey } of iconRemaps) {
    if (fromKey && toKey && remapped === fromKey) remapped = toKey
  }
  return remapped
}

/**
 * message の characterKey / iconKey にリマップルールを適用
 */
function remapMessage(step: ScenarioStepMessageType, rules: RemapRules, hits: RemapHits): ScenarioStepMessageType {
  const characterKey = remapCharacterKey(step.characterKey, rules.characterMap)
  const iconKey = remapIconKey(step.iconKey, rules.iconRemaps)
  if (characterKey !== step.characterKey) hits.characters++
  if (iconKey !== step.iconKey) hits.icons++

  // 変更がなければ元のオブジェクトを返す(メモリ節約)
  if (characterKey === step.characterKey && iconKey === step.iconKey) return step
  return { ...step, characterKey, iconKey }
}

/**
 * gameScript の characterKey にリマップルールを適用 (iconKey は持たない)
 */
function remapGameScript(
  step: ScenarioStepGameScriptType,
  rules: RemapRules,
  hits: RemapHits
): ScenarioStepGameScriptType {
  const characterKey = remapCharacterKey(step.characterKey, rules.characterMap)
  if (characterKey === step.characterKey) return step
  hits.characters++
  return { ...step, characterKey }
}

/**
 * ステップ(Record)に対してリマップルールを適用
 */
function remapSteps(steps: ScenarioStepRecordType, rules: RemapRules, hits: RemapHits): ScenarioStepRecordType {
  return Object.fromEntries(
    Object.entries(steps).map(([id, step]) => {
      if (step.kind === 'message') return [id, { ...remapMessage(step, rules, hits), id }]
      if (step.kind === 'gameScript') return [id, { ...remapGameScript(step, rules, hits), id }]
      return [id, step]
    })
  )
}

/**
 * OmikujiData全体に対してリマップを適用し、書き換えたステップ数も返す
 * 対象: assets.scenarios
 */
export function applyRemapsWithHits(
  data: OmikujiDataType,
  rules: RemapRules
): { data: OmikujiDataType; hits: RemapHits } {
  const hits: RemapHits = { characters: 0, icons: 0 }
  if (Object.keys(rules.characterMap).length === 0 && rules.iconRemaps.length === 0) return { data, hits }

  // 元のデータは書き換えない (scenarios だけ新しいオブジェクトにする。ほかは同じ参照のまま)
  const scenarios = Object.fromEntries(
    Object.entries(data.assets?.scenarios ?? {}).map(([key, scenario]) => [
      key,
      { ...scenario, steps: remapSteps(scenario.steps, rules, hits) },
    ])
  ) as OmikujiDataType['assets']['scenarios']

  return { data: { ...data, assets: { ...data.assets, scenarios } }, hits }
}

export const applyRemaps = (data: OmikujiDataType, rules: RemapRules): OmikujiDataType =>
  applyRemapsWithHits(data, rules).data
