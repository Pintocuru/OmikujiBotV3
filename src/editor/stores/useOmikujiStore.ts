// src/editor/stores/useOmikujiStore.ts
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { OmikujiDataSchema, OmikujiDataType } from '@/types/OmikujiData/'
import { useDataIO } from './composables/useDataIO'
import { useDataMerge } from './composables/useDataMerge'
import { useAssetCRUD } from './composables/useAssetCRUD'
import { useEventCRUD } from './composables/useEventCRUD'
import { useSettingsOperations } from './composables/useSettingsOperations'
import { useCategoryReplace } from './composables/useCategoryReplace'
import { DataSource } from '@/editor/types'
import { useEventProperties } from './composables/useEventProperties'
import { useAssetProperties } from './composables/useAssetProperties'
import { useEventSort } from './composables/useEventSort'
import { useAssetSort } from './composables/useAssetSort'
import type { ParseIssue } from '@/types/core/ParseIssues'

/**
 * おみくじデータの中心的なstore
 */
export const useOmikujiStore = defineStore('omikuji', () => {
  // コアデータ
  const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))

  // 変更追跡
  const hasChanged = ref(false)
  // 読み込み時に除外した要素・既定値に戻したフィールド。保存すると除外分は消えるため、保存済みになったら空にする
  const loadIssues = ref<ParseIssue[]>([])
  const resetChangeState = () => {
    hasChanged.value = false
    loadIssues.value = []
  }

  // 読み込んだデータの種類
  const dataSource = ref<DataSource>('unknown')

  // データIO・マージ
  const dataIO = useDataIO(data, dataSource, loadIssues, hasChanged)
  const dataMerge = useDataMerge(data, hasChanged, loadIssues)

  // Assets操作
  const eventCRUD = useEventCRUD(data, hasChanged)
  const assetCRUD = useAssetCRUD(data, hasChanged)

  const eventProperties = useEventProperties(eventCRUD)
  const assetProperties = useAssetProperties(assetCRUD)

  // 並び替え
  const eventSort = useEventSort(data, hasChanged)
  const assetSort = useAssetSort(data, hasChanged)

  // 設定操作
  const settingsOps = useSettingsOperations(data, hasChanged)

  // カテゴリ単位の置き換え(JSON直接編集)
  const categoryReplace = useCategoryReplace(data, hasChanged)

  return {
    // コアデータ
    data,
    hasChanged,
    resetChangeState,
    loadIssues,
    dataSource,

    // データIO・マージ
    ...dataIO,
    ...dataMerge,

    // Events操作
    ...eventCRUD,
    ...eventProperties,

    // Assets操作
    ...assetCRUD,
    ...assetProperties,

    // その他
    ...eventSort,
    ...assetSort,
    ...settingsOps,
    ...categoryReplace,
  }
})
