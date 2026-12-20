// src/editor/stores/composables/useDataMerge.ts
import { Ref, toRaw } from 'vue'
import {
  assetCategory,
  AssetCategoryType,
  eventCategory,
  EventCategoryType,
  OmikujiDataType,
} from '@/types/OmikujiData'
import { useDataMergeHelpers } from './useDataMergeHelpers'
import { ImportPreview } from '@/editor/types'
import { normalizeData } from '@/common/migrations/index'
import { dialog } from '@/common/Dialog/dialogState'
import { notify } from '@/common/Notice/notify'
import {
  repairUnsupportedLayout,
  reportDataMismatch,
  validateAgainstBuild,
} from '@/common/buildValidation/validateAgainstBuild'
import i18n from '@/i18n/editorI18n'
import { describeDataError, notifyDataMigrated } from './dataLoadMessages'
import { isDev } from '@/common/AppEnv'

const t = (key: string) => i18n.global.t(key)
const translateBuildMismatch = (key: string, values?: Record<string, string>) =>
  String(i18n.global.t(key, values ?? {}))

/**
 * structuredClone は Vue の reactive proxy を複製できないため、
 * ネストした proxy まで剥がしてから複製する。
 * スプレッド代入などで proxy が生データ側へ混入するため、toRaw だけでは足りない。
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
  const helpers = useDataMergeHelpers()

  // インポートされたデータを既存データにマージ
  const mergeDataSets = (importedRawData: unknown, preview: ImportPreview): boolean => {
    try {
      // インポートデータにマイグレーション&バリデーションを適用
      const { data: importedData, issues, migration } = normalizeData(importedRawData)
      if (issues.length > 0) console.warn(`[merge] ${issues.length}件の不正な要素を除外しました`, issues)

      const result = processPartialMerge(importedData, preview)

      if (isDev) repairUnsupportedLayout(result)

      // loadData と同様、このビルドで未対応のキー(gameScript など)を含むデータは取り込まない
      const unsupported = validateAgainstBuild(result)
      if (unsupported.length > 0 && !isDev) {
        reportDataMismatch(unsupported, { translate: translateBuildMismatch })
        return false
      }

      notifyDataMigrated(migration)
      notify.success(t('dataOperation.mergeSuccess'))

      data.value = result
      hasChanged.value = true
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

      result.events[category] = helpers.mergeEventCategoryData<K>(currentItems, importItems, config.mode)
    }
    eventCategory.forEach(mergeEventCategory)

    // assets
    const mergeAssetCategory = <K extends AssetCategoryType>(category: K) => {
      const config = preview.recordCategories[category]
      if (!config.enabled) return

      const currentItems = result.assets[category]
      const importItems = importedData.assets[category]

      result.assets[category] = helpers.mergeCategoryData<K>(currentItems, importItems, config.mode)
    }
    assetCategory.forEach(mergeAssetCategory)

    return result
  }

  return { mergeDataSets }
}
