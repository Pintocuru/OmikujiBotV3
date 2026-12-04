// src/console/log/StreamActivity/composables/useStreamActivity.ts
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { streamActivityApi } from '@/manager/services/streamActivityApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import type { StreamActivityDataType, StreamActivityListItemType } from '@/types/api'
import { ConsoleStatus } from '@/console/types'
import { HTTP } from '@server/core/constants'

// GameLog (useGameLog) と同じ間隔
const REFRESH_INTERVAL_MS = 5000

/**
 * 活動の記録の画面のデータ (枠の一覧・選択中の枠) と、自動更新
 * - サーバーに接続できないときは status が 'offline' になる (画面で案内を出す)
 */
export function useStreamActivity() {
  const streams = ref<StreamActivityListItemType[]>([])
  const selectedStreamId = ref<string | null>(null)
  const data = ref<StreamActivityDataType | null>(null)

  const status = ref<ConsoleStatus>('loading')
  const errorMessage = ref('')
  const actionError = ref('') // 削除できなかったときの案内 (画面全体のエラーにはしない)
  const lastLoadedAt = ref(0)
  const autoRefresh = ref(true)

  let timer: ReturnType<typeof setInterval> | undefined
  let requestId = 0 // 古いレスポンスで画面を上書きしないため

  const handleError = (error: unknown) => {
    if (error instanceof ConnectionError) {
      status.value = 'offline'
      errorMessage.value = ''
    } else {
      status.value = 'error'
      errorMessage.value = error instanceof Error ? error.message : String(error)
    }
  }

  const loadData = async (streamId: string) => {
    const id = ++requestId
    const loaded = await streamActivityApi.loadStreamActivity(streamId)
    if (id !== requestId) return
    data.value = loaded
  }

  /** 一覧と、選択中の枠を読み込む */
  const refresh = async () => {
    try {
      streams.value = await streamActivityApi.listStreamActivities()
      if (selectedStreamId.value && !streams.value.some((s) => s.streamId === selectedStreamId.value)) {
        selectedStreamId.value = null
        data.value = null
      }
      if (!selectedStreamId.value) selectedStreamId.value = streams.value[0]?.streamId ?? null
      if (selectedStreamId.value) await loadData(selectedStreamId.value)
      else data.value = null
      status.value = 'online'
      errorMessage.value = ''
      lastLoadedAt.value = Date.now()
    } catch (error) {
      handleError(error)
    }
  }

  const selectStream = async (streamId: string) => {
    selectedStreamId.value = streamId
    data.value = null
    try {
      await loadData(streamId)
      status.value = 'online'
      lastLoadedAt.value = Date.now()
    } catch (error) {
      handleError(error)
    }
  }

  const removeStream = async (streamId: string) => {
    actionError.value = ''
    try {
      await streamActivityApi.deleteStreamActivity(streamId)
      if (selectedStreamId.value === streamId) selectedStreamId.value = null
      await refresh()
    } catch (error) {
      // 進行中の枠 (いま集計している枠) は、サーバーが断る
      if ((error as { code?: number }).code === HTTP.CONFLICT) {
        actionError.value = '進行中の配信は削除できません。次の配信が始まってから削除してください。'
      } else {
        handleError(error)
      }
    }
  }

  const stopTimer = () => {
    if (timer) clearInterval(timer)
    timer = undefined
  }
  const startTimer = () => {
    stopTimer()
    timer = setInterval(() => {
      if (autoRefresh.value && !document.hidden) void refresh()
    }, REFRESH_INTERVAL_MS)
  }

  onMounted(() => {
    void refresh()
    startTimer()
  })
  onBeforeUnmount(stopTimer)

  return {
    streams,
    selectedStreamId,
    data,
    status,
    errorMessage,
    actionError,
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectStream,
    removeStream,
  }
}
