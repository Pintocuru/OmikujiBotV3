// src/editor/apps/JsonMerge/composables/useJsonMergePreview.ts
import { onBeforeUnmount, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { countAssets, countEvents, createEmptyReport, processMerge, type MergeReport } from '@/common/JsonMerge'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import type { JsonMergeSources } from './useJsonMergeSources'

export interface MergePreview {
  report: MergeReport
  total: { eventCount: number; assetCount: number }
}

/**
 * マージ結果のプレビュー。ビルドと同じ processMerge を、ソースの読み込みだけ API にして実行する
 * (jsonMerge が変わったら少し待って自動で再実行。ソースファイルの変更は「読み直す」で反映)
 */
export function useJsonMergePreview(sources: JsonMergeSources) {
  const { data } = storeToRefs(useOmikujiStore())

  const preview = ref<MergePreview | null>(null)
  const failure = ref<string | null>(null)
  const isRunning = ref(false)

  let runId = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  const run = async () => {
    const current = ++runId
    // ファイル一覧が取れるまでは実行しない (取れるまでは全部「見つからない」になってしまう)
    // 取得に失敗したときも実行しない (表示は呼び出し側が sources.hasError で出す)
    if (!sources.isLoaded.value || sources.hasError.value || data.value.jsonMerge.length === 0) {
      preview.value = null
      failure.value = null
      isRunning.value = false
      return
    }

    isRunning.value = true
    try {
      const report = createEmptyReport()
      const merged = await processMerge(data.value, sources.createLoader(), report)
      if (current !== runId) return // 後から始めた実行に任せる
      preview.value = { report, total: { eventCount: countEvents(merged), assetCount: countAssets(merged) } }
      failure.value = null
    } catch (error) {
      if (current !== runId) return
      preview.value = null
      failure.value = error instanceof Error ? error.message : String(error)
    } finally {
      if (current === runId) isRunning.value = false
    }
  }

  const schedule = () => {
    clearTimeout(timer)
    timer = setTimeout(run, 300)
  }

  /** ソースファイルの一覧と中身を読み直して再実行 */
  const reload = async () => {
    await sources.refresh()
    await run()
  }

  // 設定が変わったとき / ファイル一覧が取れたときに再実行
  watch(() => JSON.stringify(data.value.jsonMerge), schedule, { immediate: true })
  watch(() => sources.isLoaded.value, schedule)

  onBeforeUnmount(() => {
    clearTimeout(timer)
    runId++ // 実行中の結果は捨てる
  })

  return { preview, failure, isRunning, reload }
}

export type JsonMergePreviewState = ReturnType<typeof useJsonMergePreview>
