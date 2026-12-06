// src/console/common/composables/useConsoleRefresh.ts
// LiveConsole の各画面 (users / log) で共通の、読み込みの状態と自動更新
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ConnectionError } from '@/manager/services/baseApiClient'
import type { ConsoleStatus } from '@/console/types'

/** unknown のエラーを、画面に出す文字列にする */
export const errorMessageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

/**
 * 読み込み (refresh) の状態と、一定間隔の自動更新を管理する
 * - サーバーに接続できないときは status が 'offline' になる (画面で案内を出す)
 * - refresh が重なったときは、最後に始めたものだけが画面に反映される (古い応答で上書きしない)
 * - 画面を閉じたあとに終わった読み込みは、何も反映しない
 *
 * @param load 読み込み本体。応答を受け取ったあと、画面に反映する前に isStale() を確認する。
 *             反映しなかったとき (古い・今は反映できない) は false を返す
 */
export function useConsoleRefresh(options: {
  intervalMs: number
  load: (isStale: () => boolean) => Promise<boolean | void>
}) {
  const status = ref<ConsoleStatus>('loading')
  const errorMessage = ref('')
  const lastLoadedAt = ref(0)
  const autoRefresh = ref(true)

  let timer: ReturnType<typeof setInterval> | undefined
  let requestId = 0

  /** 読み込みの失敗を status に反映する (読み込み以外の失敗を、同じ表示にしたいときも使う) */
  const handleError = (error: unknown) => {
    if (error instanceof ConnectionError) {
      status.value = 'offline'
      errorMessage.value = ''
    } else {
      status.value = 'error'
      errorMessage.value = errorMessageOf(error)
    }
  }

  const markOnline = () => {
    status.value = 'online'
    errorMessage.value = ''
    lastLoadedAt.value = Date.now()
  }

  const refresh = async () => {
    const id = ++requestId
    try {
      const applied = await options.load(() => id !== requestId)
      if (applied === false || id !== requestId) return
      markOnline()
    } catch (error) {
      if (id === requestId) handleError(error)
    }
  }

  const stopTimer = () => {
    if (timer) clearInterval(timer)
    timer = undefined
  }

  onMounted(() => {
    void refresh()
    timer = setInterval(() => {
      if (autoRefresh.value && !document.hidden) void refresh()
    }, options.intervalMs)
  })
  onBeforeUnmount(() => {
    requestId++
    stopTimer()
  })

  return { status, errorMessage, lastLoadedAt, autoRefresh, refresh, handleError, markOnline }
}
