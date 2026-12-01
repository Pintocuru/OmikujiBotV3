// src/common/buildValidation/collectRequirements.ts
import { UiSchema } from '@/types/OmikujiData/ui/UiSchema'
import { DATA_VERSION } from '@/version'
import { DATA_VERSION_3_0000001007 } from '@/common/migrations/v3/renameProperties1007'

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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

/** データ内の step(kind 一致)から、指定したプロパティの文字列を集める。assets 配下のどこにあっても拾える */
const collectStepKeys = (node: unknown, kind: string, prop: string, found: Set<string>): void => {
  if (Array.isArray(node)) {
    node.forEach((child) => collectStepKeys(child, kind, prop, found))
    return
  }
  if (!isRecord(node)) return

  const value = node[prop]
  if (node.kind === kind && typeof value === 'string' && value) found.add(value)
  Object.values(node).forEach((child) => collectStepKeys(child, kind, prop, found))
}

/**
 * データが使っている機能を集める(読み込み済みデータでも、JSON の生データでも使える)
 * - UI: settings に設定がある種別 + シナリオの message step が指す uiKey
 * - レイアウト: ui.layout(無い場合は、読み込み時と同じ既定値になる)
 * - gameScript: gameScript step が指す scriptKey
 */
export const collectRequirements = (data: unknown): PresetRequirements => {
  const root = isRecord(data) ? data : {}
  const ui = isRecord(root.ui) ? root.ui : {}

  const uiKeys = new Set<string>()
  if (isRecord(ui.settings)) {
    for (const [kind, value] of Object.entries(ui.settings)) {
      if (value) uiKeys.add(kind)
    }
  }
  collectStepKeys(root.assets, 'message', 'uiKey', uiKeys)

  // 読み込み時の検証(UiSchema)と同じ結果にするため、既定値の扱いもスキーマに任せる
  const layout = UiSchema.shape.layout.parse(ui.layout)

  const scriptKeys = new Set<string>()
  collectStepKeys(root.assets, 'gameScript', 'scriptKey', scriptKeys)

  return {
    ui: [...uiKeys],
    layouts: layout ? [layout] : [],
    gameScripts: [...scriptKeys],
  }
}

/**
 * JSON の生データから使用機能を判定できる dataVersion か
 * - 3.0000001007 より前は、読み込み時の変換(V2→V3、steps の Record 化、scriptId→scriptKey など)で形が変わる。
 *   生データのままでは正しく拾えないので判定しない
 * - 現行より新しいデータは読み込めないので、判定しない
 */
export const canCollectRequirements = (dataVersion: number): boolean =>
  dataVersion >= DATA_VERSION_3_0000001007 && dataVersion <= DATA_VERSION

/**
 * JSON の生データから使用機能を集める。判定できないときは undefined
 * - undefined は「判定できない」であって、「使っている機能がない」(空の配列)とは別物
 */
export const collectRequirementsOfJson = (json: unknown, dataVersion: number): PresetRequirements | undefined =>
  canCollectRequirements(dataVersion) ? collectRequirements(json) : undefined
