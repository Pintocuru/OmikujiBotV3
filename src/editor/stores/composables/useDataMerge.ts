// src/editor/stores/composables/useDataMerge.ts
import { Ref, toRaw } from 'vue'
import {
  assetCategory,
  AssetCategoryType,
  eventCategory,
  EventCategoryType,
  OmikujiDataType,
} from '@/types/OmikujiData'
import { mergeCategoryData, mergeEventCategoryData } from './useDataMergeHelpers'
import { ImportPreview } from '@/editor/types'
import { normalizeData } from '@/common/migrations/index'
import { dialog } from '@/common/Dialog/dialogState'
import { notify } from '@/common/Notice/notify'
import { logParseIssues } from '@/common/ParseIssues/logParseIssues'
import i18n from '@/i18n/editorI18n'
import { describeDataError, guardAgainstBuild, notifyDataMigrated } from './dataLoadMessages'

const t = (key: string) => String(i18n.global.t(key))

/**
 * structuredClone は Vue の reactive proxy を複製できないため、
 * ネストした proxy まで剥がしてから複製する。
 * スプレッド代入などで proxy が生データ側へ混入するため、toRaw だけでは足りない。
 * (JSON 経由の複製は undefined の値を持つキーが消えるため使わない)
 */
const deepToRaw = (value: unknown): unknown => {
  const raw = toRaw(value)

  if (Array.isArray(raw)) return raw.map(deepToRaw)

  if (raw !== null && typeof raw === 'object') {
    const prototype = Object.getPrototypeOf(raw)
    if (prototype !== Object.prototype && prototype !== null) return raw

    const result: Record<string, unknown> = {}
    for (const [key, entry] of Object.entries(raw)) result[key] = deepToRaw(entry)
    return result
  }

  return raw
}

const cloneData = (value: OmikujiDataType): OmikujiDataType => structuredClone(deepToRaw(value)) as OmikujiDataType

/**
 * データマージ機能
 */
export function useDataMerge(data: Ref<OmikujiDataType>, hasChanged: Ref<boolean>) {
  // インポートされたデータを既存データにマージ
  const mergeDataSets = (importedRawData: unknown, preview: ImportPreview): boolean => {
    try {
      // インポートデータにマイグレーション&バリデーションを適用
      const { data: importedData, issues, migration } = normalizeData(importedRawData)
      logParseIssues('editor:merge', issues)

      const result = processPartialMerge(importedData, preview)

      // loadData と同様、このビルドで未対応のキー(gameScript など)を含むデータは取り込まない
      if (!guardAgainstBuild(result).accepted) return false

      // data の参照は差し替えない(差し替えは「別データの読み込み」として、表示位置のリセットが走るため)
      Object.assign(data.value, result)
      hasChanged.value = true
      notifyDataMigrated(migration)
      notify.success(t('dataOperation.mergeSuccess'))
      return true
    } catch (error) {
      void dialog.alert({ tone: 'error', title: t('dataOperation.mergeError'), text: describeDataError(error) })
      console.error('Merge error:', error)
      return false
    }
  }

  // 部分マージ処理
  const processPartialMerge = (importedData: OmikujiDataType, preview: ImportPreview): OmikujiDataType => {
    const result: OmikujiDataType = cloneData(data.value)

    // events
    const mergeEventCategory = <K extends EventCategoryType>(category: K) => {
      const config = preview.recordCategories[category]
      if (!config.enabled) return

      const currentItems = result.events[category]
      const importItems = importedData.events[category]

      result.events[category] = mergeEventCategoryData<K>(currentItems, importItems, config.mode)
    }
    eventCategory.forEach(mergeEventCategory)

    // assets
    const mergeAssetCategory = <K extends AssetCategoryType>(category: K) => {
      const config = preview.recordCategories[category]
      if (!config.enabled) return

      const currentItems = result.assets[category]
      const importItems = importedData.assets[category]

      result.assets[category] = mergeCategoryData<K>(currentItems, importItems, config.mode)
    }
    assetCategory.forEach(mergeAssetCategory)

    return result
  }

  return { mergeDataSets }
}
