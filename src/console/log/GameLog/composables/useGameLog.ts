// src/console/log/GameLog/composables/useGameLog.ts
import { computed, ref } from 'vue'
import { gameStateApi } from '@/manager/services/gameStateApi'
import type { GameStateListItemType, GameStateType, StreamGameFileType } from '@/types/api'
import { dateKeyFromStreamId } from '@/console/common/scripts/recordDate'
import { useConsoleRefresh } from '@/console/common/composables/useConsoleRefresh'

const REFRESH_INTERVAL_MS = 5000

/**
 * LiveConsole のデータ (配信一覧・選択中の配信・eventKey) と、自動更新
 * - サーバーに接続できないときは status が 'offline' になる (画面で案内を出す)
 */
export function useGameLog() {
  const streams = ref<GameStateListItemType[]>([])
  const selectedDate = ref<string | null>(null) // カレンダーで選んだ日付 'YYYY-MM-DD'
  const selectedStreamId = ref<string | null>(null)
  const file = ref<StreamGameFileType | null>(null)
  const selectedEventKey = ref<string | null>(null)

  let fileRequestId = 0 // 配信の切り替えが重なったとき、古いレスポンスで画面を上書きしないため
  const fileLoading = ref(false)
  let visibleFileLoads = 0
  const loadedListedAt = ref<{ streamId: string; updatedAt: number } | null>(null)

  // 配信の日付は streamId の日付部分 (深夜をまたいでも開始日)。日付形式でなければ updatedAt のローカル日付
  const dateOf = (stream: GameStateListItemType) => dateKeyFromStreamId(stream.streamId, stream.updatedAt)
  // 配信がある日付 (streams の並び順のまま。先頭が最新配信の日付)
  const streamDates = computed(() => {
    const dates: string[] = []
    for (const stream of streams.value) {
      const date = dateOf(stream)
      if (date && !dates.includes(date)) dates.push(date)
    }
    return dates
  })
  // 選んだ日付の配信だけ (並び順は streams のまま)
  const visibleStreams = computed(() => streams.value.filter((stream) => dateOf(stream) === selectedDate.value))

  const eventKeys = computed(() => Object.keys(file.value?.states ?? {}))
  const currentState = computed<GameStateType | null>(() => {
    const key = selectedEventKey.value
    return key && file.value ? (file.value.states[key] ?? null) : null
  })

  /** 選択中の eventKey が消えていたら、先頭に合わせる */
  const syncEventKey = () => {
    const keys = eventKeys.value
    if (selectedEventKey.value && keys.includes(selectedEventKey.value)) return
    selectedEventKey.value = keys[0] ?? null
  }

  const loadFile = async (streamId: string, options: { listedUpdatedAt?: number; showLoading?: boolean } = {}) => {
    const id = ++fileRequestId
    if (options.showLoading) {
      visibleFileLoads++
      fileLoading.value = true
    }
    try {
      const loaded = await gameStateApi.loadGameState(streamId)
      if (id !== fileRequestId) return
      file.value = loaded
      loadedListedAt.value =
        options.listedUpdatedAt === undefined ? null : { streamId, updatedAt: options.listedUpdatedAt }
      syncEventKey()
    } finally {
      if (options.showLoading) {
        visibleFileLoads = Math.max(0, visibleFileLoads - 1)
        fileLoading.value = visibleFileLoads > 0
      }
    }
  }

  /** 一覧と、選択中の配信を読み込む (自動更新と同じ。重なったときは新しい方だけが反映される) */
  const { status, errorMessage, lastLoadedAt, autoRefresh, refresh, handleError, markOnline } = useConsoleRefresh({
    intervalMs: REFRESH_INTERVAL_MS,
    load: async (isStale) => {
      const list = await gameStateApi.listGameStates()
      if (isStale()) return false
      streams.value = list
      const previousStreamId = selectedStreamId.value
      if (selectedStreamId.value && !streams.value.some((s) => s.streamId === selectedStreamId.value)) {
        selectedStreamId.value = null
        file.value = null
        loadedListedAt.value = null
      }
      // 選択中の日付に配信がなくなったら (削除など)、最新配信の日付へ移る
      if (!selectedDate.value || !streamDates.value.includes(selectedDate.value)) {
        selectedDate.value = streamDates.value[0] ?? null
      }
      if (!selectedStreamId.value) selectedStreamId.value = visibleStreams.value[0]?.streamId ?? null
      if (selectedStreamId.value) {
        const streamId = selectedStreamId.value
        const listed = list.find((s) => s.streamId === streamId)
        // ファイル内 updatedAt と一覧の mtime は別物。読み込み時点の一覧値を比較基準にする。
        const loadedAt = loadedListedAt.value
        const unchanged =
          file.value?.streamId === streamId &&
          loadedAt?.streamId === streamId &&
          listed !== undefined &&
          loadedAt.updatedAt === listed.updatedAt
        if (!unchanged) {
          await loadFile(streamId, {
            listedUpdatedAt: listed?.updatedAt,
            showLoading: previousStreamId !== streamId,
          })
        }
      } else {
        file.value = null
        loadedListedAt.value = null
        syncEventKey()
      }
    },
  })

  const selectStream = async (streamId: string) => {
    // 選択中の日付を、その配信の日付に合わせる (一覧にまだなければ、配信ID から求める)
    const stream = streams.value.find((s) => s.streamId === streamId)
    const date = stream ? dateOf(stream) : dateKeyFromStreamId(streamId, 0)
    if (date) selectedDate.value = date
    selectedStreamId.value = streamId
    selectedEventKey.value = null
    file.value = null
    loadedListedAt.value = null
    try {
      const listed = streams.value.find((item) => item.streamId === streamId)
      await loadFile(streamId, { listedUpdatedAt: listed?.updatedAt, showLoading: true })
      markOnline()
    } catch (error) {
      handleError(error)
    }
  }

  /** カレンダーで日付を選ぶ。その日の先頭の配信を選び、その配信の先頭の eventKey を選ぶ */
  const selectDate = async (date: string) => {
    selectedDate.value = date
    const first = streams.value.find((stream) => dateOf(stream) === date)
    if (first) await selectStream(first.streamId)
  }

  const selectEventKey = (eventKey: string) => {
    selectedEventKey.value = eventKey
  }

  const removeStream = async (streamId: string) => {
    try {
      await gameStateApi.deleteGameState(streamId)
      if (selectedStreamId.value === streamId) selectedStreamId.value = null
      await refresh()
    } catch (error) {
      handleError(error)
    }
  }

  return {
    streams,
    streamDates,
    visibleStreams,
    selectedDate,
    selectedStreamId,
    file,
    fileLoading,
    eventKeys,
    selectedEventKey,
    currentState,
    status,
    errorMessage,
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectStream,
    selectDate,
    selectEventKey,
    removeStream,
  }
}
