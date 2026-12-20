// src/generator/stores/useAppStore.ts
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { OmikujiDataType } from '@/types/OmikujiData'
import { useAppStatus } from './useAppStatus'
import { useBotMessageActions } from './useBotMessageActions'
import { createAppServices } from './createAppServices'
import { isOmikujiDataLike, normalizeData } from '@/common/migrations/index'
import { logParseIssues } from '@/common/ParseIssues/logParseIssues'
import type { ParseIssue } from '@/types/core/ParseIssues'
import { repairUnsupportedLayout } from '@/common/buildValidation/validateAgainstBuild'
import { isDev } from '@/common/AppEnv'

// グローバルデータの初期化
// omikujiData.js が無い・読めない場合は初期データで起動し、hasData=false のまま画面でエラーを伝える
const { omikujiData: rawOmikujiData } = window
let initialHasData = isOmikujiDataLike(rawOmikujiData)
let initialDataError: string | null = null
let omikujiData: OmikujiDataType
let initialIssues: ParseIssue[] = []
try {
  const result = normalizeData(rawOmikujiData, { allowEmpty: true })
  omikujiData = result.data
  if (isDev) repairUnsupportedLayout(omikujiData)
  initialIssues = result.issues
  logParseIssues('omikujiData.js', initialIssues)
} catch (error) {
  console.error('omikujiData.js の読み込みに失敗:', error)
  initialHasData = false
  initialDataError = error instanceof Error ? error.message : String(error)
  omikujiData = normalizeData(undefined, { allowEmpty: true }).data
}

export const useAppStore = defineStore('app', () => {
  // ref
  const data = ref<OmikujiDataType>(omikujiData)

  // 実データ(omikujiData.js またはサーバー)を読み込めているか
  const hasData = ref(initialHasData)
  const dataErrorDetail = ref<string | null>(initialDataError)

  // 読み込み時に除外した要素・既定値に戻したフィールド (動作は止めず、コンソールとわんコメに知らせるだけ)
  const dataIssues = ref<ParseIssue[]>(initialIssues)

  // データを更新
  const loadData = (newData: OmikujiDataType) => {
    console.log('📥 loadData: データを更新します')
    const result = normalizeData(newData)
    if (isDev) repairUnsupportedLayout(result.data)
    data.value = result.data
    dataIssues.value = result.issues
    logParseIssues('プラグイン', result.issues)
    hasData.value = true
    dataErrorDetail.value = null
    console.log('✅ loadData: 完了')
  }
  // アプリ状態
  const appStatus = useAppStatus()

  // botMessage
  const botMessageActions = useBotMessageActions()

  // 各種Service
  const services = createAppServices(() => data.value.settings.generator.locale)

  return {
    data,
    hasData,
    dataErrorDetail,
    dataIssues,
    loadData,

    ...appStatus,
    ...botMessageActions,
    ...services,
  }
})
