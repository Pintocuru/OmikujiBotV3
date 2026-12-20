// src/common/buildValidation/collectRequirements.ts
import { UiSchema } from '@/types/OmikujiData/ui/UiSchema'
import { DATA_VERSION } from '@/version'

/**
 * データが使っている機能(UI / レイアウト / gameScript)の抽出
 * - サーバー(Manager の一覧)と、ビルド未対応の検証(validateAgainstBuild)で共有する
 * - ビルドの登録内容には依存しない純粋関数(dialog や registry を import しない)
 */
export type PresetRequirements = {
  ui: string[]
  layouts: string[]
  gameScripts: string[]
}

/** 使用機能の種別(PresetRequirements の ui / layouts / gameScripts に対応) */
export type RequirementType = 'ui' | 'layout' | 'gameScript'

/**
 * 使用機能が「データのどこから来たか」
 * - 不一致のエラーで「何をどう直せばいいか」を示すために持つ(判定そのものには使わない)
 */
export type RequirementOrigin =
  | { from: 'settings' }
  | { from: 'layout' }
  | { from: 'messageStep'; scenarioId?: string; scenarioName?: string; stepId?: string }
  | { from: 'gameScriptStep'; scenarioId?: string; scenarioName?: string; stepId?: string }

/**
 * 未対応のキー(ビルドに登録が無い使用機能)
 * - origins: データのどこから来た要求か(あれば。Manager の一覧のように出所を持たない経路では省略される)
 * - validateAgainstBuild と describeMismatch が共有する(両者が互いを import しないよう、ここに置く)
 */
export type UnsupportedKey = { type: RequirementType; key: string; origins?: RequirementOrigin[] }

/** 使用機能 1 つぶんと、その出所(同じ機能を複数箇所が使うときは origins に並ぶ) */
export type RequirementEntry = { type: RequirementType; key: string; origins: RequirementOrigin[] }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

type ScenarioScope = { scenarioId?: string; scenarioName?: string }

const asString = (value: unknown): string | undefined => (typeof value === 'string' && value ? value : undefined)

/** 同じ出所(from・シナリオ・ステップが同じ)は 1 つにまとめる */
const originId = (origin: RequirementOrigin): string =>
  'scenarioId' in origin ? `${origin.from}|${origin.scenarioId ?? ''}|${origin.stepId ?? ''}` : origin.from

class EntryCollector {
  private readonly entries = new Map<string, RequirementEntry>()
  private readonly seenOrigins = new Set<string>()

  add(type: RequirementType, key: string, origin: RequirementOrigin): void {
    const id = `${type}\u0000${key}`
    let entry = this.entries.get(id)
    if (!entry) {
      entry = { type, key, origins: [] }
      this.entries.set(id, entry)
    }
    const originKey = `${id}\u0000${originId(origin)}`
    if (this.seenOrigins.has(originKey)) return
    this.seenOrigins.add(originKey)
    entry.origins.push(origin)
  }

  list(): RequirementEntry[] {
    return [...this.entries.values()]
  }
}

/**
 * データ内の step(kind 一致)から、指定したプロパティの文字列を集める。assets 配下のどこにあっても拾える
 * - シナリオ(steps と id を持つオブジェクト)の中にある step には、シナリオの id / 名前を出所として付ける
 */
const collectStepKeys = (
  node: unknown,
  kind: string,
  prop: string,
  scope: ScenarioScope,
  onFound: (key: string, scope: ScenarioScope, stepId: string | undefined) => void
): void => {
  if (Array.isArray(node)) {
    node.forEach((child) => collectStepKeys(child, kind, prop, scope, onFound))
    return
  }
  if (!isRecord(node)) return

  // シナリオ: steps を持ち、id がある(step 自身は kind を持つので区別できる)
  const isScenario = 'steps' in node && typeof node.kind !== 'string' && asString(node.id) !== undefined
  const nextScope: ScenarioScope = isScenario
    ? { scenarioId: asString(node.id), scenarioName: asString(node.name) }
    : scope

  const value = node[prop]
  if (node.kind === kind && typeof value === 'string' && value) onFound(value, nextScope, asString(node.id))
  Object.values(node).forEach((child) => collectStepKeys(child, kind, prop, nextScope, onFound))
}

/**
 * データが使っている機能を、出所つきで集める(読み込み済みデータでも、JSON の生データでも使える)
 * - UI: settings に設定がある種別 + シナリオの message step が指す uiKey
 * - レイアウト: ui.layout(無い場合は、読み込み時と同じ既定値になる)
 * - gameScript: gameScript step が指す scriptKey
 */
export const collectRequirementEntries = (data: unknown): RequirementEntry[] => {
  const root = isRecord(data) ? data : {}
  const ui = isRecord(root.ui) ? root.ui : {}
  const collector = new EntryCollector()

  if (isRecord(ui.settings)) {
    for (const [kind, value] of Object.entries(ui.settings)) {
      if (value) collector.add('ui', kind, { from: 'settings' })
    }
  }
  collectStepKeys(root.assets, 'message', 'uiKey', {}, (key, scope, stepId) =>
    collector.add('ui', key, { from: 'messageStep', ...scope, stepId })
  )

  // 読み込み時の検証(UiSchema)と同じ結果にするため、既定値の扱いもスキーマに任せる
  const layout = UiSchema.shape.layout.parse(ui.layout)
  if (layout) collector.add('layout', layout, { from: 'layout' })

  collectStepKeys(root.assets, 'gameScript', 'scriptKey', {}, (key, scope, stepId) =>
    collector.add('gameScript', key, { from: 'gameScriptStep', ...scope, stepId })
  )

  return collector.list()
}

/** 出所つきの一覧から、種別ごとのキー一覧(PresetRequirements)にする */
export const toPresetRequirements = (entries: readonly RequirementEntry[]): PresetRequirements => {
  const keysOf = (type: RequirementType) => entries.filter((e) => e.type === type).map((e) => e.key)
  return { ui: keysOf('ui'), layouts: keysOf('layout'), gameScripts: keysOf('gameScript') }
}

/**
 * データが使っている機能を集める(読み込み済みデータでも、JSON の生データでも使える)
 * - サーバー(Manager の一覧)は、出所が不要なのでこちらを使う
 */
export const collectRequirements = (data: unknown): PresetRequirements =>
  toPresetRequirements(collectRequirementEntries(data))

/** 生データのまま scriptKey などのプロパティ名で読める最初の dataVersion(これより前は旧プロパティ名) */
const MIN_RAW_READABLE_DATA_VERSION = 3.0000001007

/**
 * JSON の生データから使用機能を判定できる dataVersion か
 * - 3.0000001007 より前は、旧プロパティ名(scriptId など)や steps の配列形式のデータで、
 *   生データのままでは正しく拾えないので判定しない。V2 も、読み込み時の変換で形が変わるので判定しない
 * - 現行より新しいデータは読み込めないので、判定しない
 */
export const canCollectRequirements = (dataVersion: number): boolean =>
  dataVersion >= MIN_RAW_READABLE_DATA_VERSION && dataVersion <= DATA_VERSION

/**
 * JSON の生データから使用機能を集める。判定できないときは undefined
 * - undefined は「判定できない」であって、「使っている機能がない」(空の配列)とは別物
 */
export const collectRequirementsOfJson = (json: unknown, dataVersion: number): PresetRequirements | undefined =>
  canCollectRequirements(dataVersion) ? collectRequirements(json) : undefined
