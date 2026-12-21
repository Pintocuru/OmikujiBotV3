// src/editor/stores/composables/useDataIO.ts
import { Ref } from 'vue'
import { OmikujiDataSchema, OmikujiDataType } from '@/types/OmikujiData'
import { DataSource } from '@/editor/types'
import { isOmikujiDataLike, normalizeData, type NormalizeOptions } from '@/common/migrations/index'
import { describeDataError, guardAgainstBuild, notifyDataMigrated, translateBuildMismatch } from './dataLoadMessages'
import { dialog } from '@/common/Dialog/dialogState'
import type { ParseIssue } from '@/types/core/ParseIssues'
import { logParseIssues } from '@/common/ParseIssues/logParseIssues'
import { formatBuildMismatchMessage } from '@/common/buildValidation/validateAgainstBuild'
import { notify } from '@/common/Notice/notify'
import i18n from '@/i18n/editorI18n'

const t = (key: string) => String(i18n.global.t(key))

/**
 * データの入出力（読み込み・保存・エクスポート）を提供
 */
export function useDataIO(
  data: Ref<OmikujiDataType>,
  dataSource: Ref<DataSource>,
  loadIssues: Ref<ParseIssue[]>,
  hasChanged: Ref<boolean>
) {
  // データを読み込み、マイグレーションとバリデーションを行う
  // このビルドで未対応のキーを含むデータは、ストアに入れず拒否する(読み込みはここ1か所)
  const applyLoadedData = (rawData: unknown, source: DataSource, options?: NormalizeOptions): boolean => {
    try {
      const { data: normalized, issues, migration } = normalizeData(rawData, options)

      const guard = guardAgainstBuild(normalized)
      if (!guard.accepted) return false
      const { unsupported, repairedLayout } = guard

      data.value = normalized
      hasChanged.value = Boolean(repairedLayout)
      notifyDataMigrated(migration)
      if (repairedLayout) {
        issues.push({
          category: 'ui',
          key: 'layout',
          path: [],
          action: 'defaulted',
          reason: `未登録レイアウト ${repairedLayout.from} を ${repairedLayout.to} へ置き換え`,
          raw: repairedLayout.from,
        })
        notify.warning(t('uiSettings.common.buildMismatch.layoutRepairedTitle'), {
          text: String(i18n.global.t('uiSettings.common.buildMismatch.layoutRepaired', repairedLayout)),
        })
      }
      if (unsupported.length > 0) {
        notify.warning(t('uiSettings.common.buildMismatch.devOpenTitle'), {
          text: formatBuildMismatchMessage(unsupported, translateBuildMismatch),
        })
      }
      loadIssues.value = issues
      logParseIssues('editor', issues)
      dataSource.value = source
      return true
    } catch (error) {
      void dialog.alert({ tone: 'error', title: t('dataOperation.loadError'), text: describeDataError(error) })
      console.error('Load data error:', error)
      return false
    }
  }

  const loadData = (rawData: unknown, options?: NormalizeOptions): boolean => applyLoadedData(rawData, 'api', options)

  // グローバルの omikujiData.js を開く
  // loaded: omikujiData.js を読み込んだ / empty: omikujiData.js が無い・読めないため初期データで開始した
  // rejected: 読み込みを拒否した(エラー表示済み)
  const openLocalOmikujiData = (): 'loaded' | 'empty' | 'rejected' => {
    if (!isOmikujiDataLike(window.omikujiData)) {
      // 実際には何も読んでいない(NO DATA)ので 'unknown'
      return applyLoadedData(undefined, 'unknown', { allowEmpty: true }) ? 'empty' : 'rejected'
    }
    return applyLoadedData(window.omikujiData, 'local') ? 'loaded' : 'rejected'
  }

  // データをJSON形式でエクスポート
  const exportData = (): string | undefined => {
    const validation = OmikujiDataSchema.safeParse(data.value)
    if (validation.success) {
      return JSON.stringify(data.value)
    }

    void dialog.alert({
      tone: 'error',
      title: t('dataOperation.exportValidationError.title'),
      text: t('dataOperation.exportValidationError.description'),
    })
    return undefined
  }

  return {
    loadData,
    openLocalOmikujiData,
    exportData,
  }
}
