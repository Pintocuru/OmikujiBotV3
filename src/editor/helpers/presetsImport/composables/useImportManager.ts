// src/editor/helpers/presetsImport/composables/useImportManager.ts
import type { ParseIssue } from '@/types/core/ParseIssues'
import { ref, computed } from 'vue'
import { DataCategoryType, OmikujiDataType, UiKind } from '@/types/OmikujiData/'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { normalizeData } from '@/common/migrations/index'
import { describeDataError, notifyDataMigrated } from '@/editor/stores/composables/dataLoadMessages'
import { generateCategoryPreview, generateComponentPreview } from './importHelpers'
import { CategoryImportConfig, ComponentImportConfig, ImportPreview } from '@/editor/types'
import i18n from '@/i18n/editorI18n'

type LoadResult = { success: true; data: OmikujiDataType } | { success: false; error: string; data?: unknown }

/**
 * インポート処理を管理するComposable
 */
export const useImportManager = () => {
  // State
  const importedData = ref<OmikujiDataType | null>(null)
  const previewData = ref<ImportPreview | null>(null)
  // 読み込んだファイルの検証結果(結合したときに loadIssues へ引き継ぐ)
  let importedIssues: ParseIssue[] = []
  const isLoading = ref(false)
  const showPreviewModal = ref(false)

  // Computed
  const enabledCategories = computed(() => {
    if (!previewData.value) return []
    return Object.entries(previewData.value.recordCategories)
      .filter(([, config]) => config.enabled)
      .map(([category]) => category as DataCategoryType)
  })

  /**
   * JSONデータから直接読み込む
   */
  const loadFromJsonData = async (jsonData: unknown): Promise<LoadResult> => {
    isLoading.value = true

    try {
      const generatorName = (jsonData as { meta?: { generatorName?: string } }).meta?.generatorName
      if (!generatorName || generatorName !== 'omikuji-bot') {
        return {
          success: false,
          error: 'invalid-metadata',
          data: jsonData,
        }
      }

      const { data: validatedData, issues, migration } = normalizeData(jsonData)
      notifyDataMigrated(migration)
      if (issues.length > 0) console.warn(`[import] ${issues.length}件の不正な要素を除外しました`, issues)
      importedData.value = validatedData
      importedIssues = issues

      return { success: true, data: validatedData }
    } catch (error) {
      const message = error instanceof Error ? describeDataError(error) : i18n.global.t('common.states.unknownError')
      return { success: false, error: message }
    } finally {
      isLoading.value = false
    }
  }

  /**
   * プレビューデータを生成
   */
  const generatePreview = () => {
    if (!importedData.value) return null

    const omikujiStore = useOmikujiStore()
    const currentData = omikujiStore.data
    const validatedImportData = importedData.value

    const { recordCategories, totalItems } = generateCategoryPreview(currentData, validatedImportData)

    const componentConfigs = generateComponentPreview(currentData, validatedImportData)

    // 読み込み側にのみある UI 設定は「読み込み側の設定」で登録しておく
    const importOnlyComponents = (Object.keys(validatedImportData.ui?.settings ?? {}) as UiKind[]).filter(
      (key) => !(key in componentConfigs)
    )
    for (const key of importOnlyComponents) {
      componentConfigs[key] = { enabled: true, useImported: true }
    }

    const preview: ImportPreview = {
      recordCategories,
      componentConfigs,
      importOnlyComponents,
      totalItems,
    }

    previewData.value = preview
    return preview
  }

  /**
   * カテゴリ設定を更新
   */
  const updateCategoryConfig = (category: DataCategoryType, config: Partial<CategoryImportConfig>) => {
    if (!previewData.value?.recordCategories[category]) return
    previewData.value.recordCategories[category] = {
      ...previewData.value.recordCategories[category],
      ...config,
    }
  }

  /**
   * コンポーネント設定を更新
   * キーが存在しない場合は新規作成（読み込み側のみのキー対応）
   */
  const updateComponentConfig = (component: UiKind, config: Partial<ComponentImportConfig>) => {
    if (!previewData.value) return

    const current = previewData.value.componentConfigs[component]
    previewData.value.componentConfigs[component] = {
      ...(current ?? { enabled: true, useImported: true }),
      ...config,
    }
  }

  /**
   * インポートを実行
   */
  const executeImport = (): boolean => {
    if (!importedData.value || !previewData.value) return false

    const omikujiStore = useOmikujiStore()
    const result = omikujiStore.mergeDataSets(importedData.value, previewData.value, importedIssues)

    if (result) resetImportProcess()

    return result
  }

  /**
   * プレビューモーダルを開く
   */
  const openPreviewModal = () => {
    showPreviewModal.value = true
  }

  /**
   * プレビューモーダルを閉じる
   */
  const closePreviewModal = () => {
    showPreviewModal.value = false
  }

  /**
   * インポートプロセスをリセット
   */
  const resetImportProcess = () => {
    importedData.value = null
    previewData.value = null
    showPreviewModal.value = false
  }

  return {
    // State
    importedData,
    previewData,
    isLoading,
    showPreviewModal,

    // Computed
    enabledCategories,

    // Actions
    loadFromJsonData,
    generatePreview,
    updateCategoryConfig,
    updateComponentConfig,
    executeImport,
    openPreviewModal,
    closePreviewModal,
  }
}
