// src/editor/stores/composables/useDataIO.ts
import { Ref } from 'vue'
import { OmikujiDataSchema, OmikujiDataType } from '@/types/OmikujiData'
import { DataSource } from '@/editor/types'
import { isOmikujiDataLike, normalizeData, type NormalizeOptions } from '@/common/migrations/index'
import { describeDataError, notifyDataMigrated } from './dataLoadMessages'
import { dialog } from '@/common/Dialog/dialogState'
import type { ParseIssue } from '@/types/core/ParseIssues'
import { logParseIssues } from '@/common/ParseIssues/logParseIssues'
import {
  repairUnsupportedLayout,
  reportDataMismatch,
  validateAgainstBuild,
} from '@/common/buildValidation/validateAgainstBuild'
import { notify } from '@/common/Notice/notify'
import { isDev } from '@/common/AppEnv'
import { formatBuildMismatchMessage } from '@/common/buildValidation/validateAgainstBuild'
import i18n from '@/i18n/editorI18n'

const t = (key: string) => i18n.global.t(key)
const translateBuildMismatch = (key: string, values?: Record<string, string>) =>
  String(i18n.global.t(key, values ?? {}))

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
  const loadData = (rawData: unknown, options?: NormalizeOptions): boolean => {
    try {
      const { data: normalized, issues, migration } = normalizeData(rawData, options)
      const repairedLayout = isDev ? repairUnsupportedLayout(normalized) : undefined

      const unsupported = validateAgainstBuild(normalized)
      if (unsupported.length > 0 && !isDev) {
        reportDataMismatch(unsupported, { translate: translateBuildMismatch })
        return false
      }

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
      dataSource.value = 'api'
      return true
    } catch (error) {
      void dialog.alert({ tone: 'error', title: t('dataOperation.loadError'), text: describeDataError(error) })
      console.error('Load data error:', error)
      return false
    }
  }

  // グローバルの omikujiData.js を開く
  // loaded: omikujiData.js を読み込んだ / empty: omikujiData.js が無い・読めないため初期データで開始した
  // rejected: 読み込みを拒否した(エラー表示済み)
  const openLocalOmikujiData = (): 'loaded' | 'empty' | 'rejected' => {
    if (!isOmikujiDataLike(window.omikujiData)) {
      if (!loadData(undefined, { allowEmpty: true })) return 'rejected'
      dataSource.value = 'unknown' // 実際には何も読んでいない(NO DATA)
      return 'empty'
    }
    if (!loadData(window.omikujiData)) return 'rejected'
    dataSource.value = 'local'
    return 'loaded'
  }

  // データをJSON形式でエクスポート
  const exportData = () => {
    const validation = OmikujiDataSchema.safeParse(data.value)
    if (validation.success) {
      return JSON.stringify(data.value)
    }

    void dialog.alert({
      tone: 'error',
      title: t('dataOperation.exportValidationError.title'),
      text: t('dataOperation.exportValidationError.description'),
    })
  }

  return {
    loadData,
    openLocalOmikujiData,
    exportData,
  }
}
