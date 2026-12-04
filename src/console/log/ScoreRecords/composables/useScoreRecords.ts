// src/console/log/ScoreRecords/composables/useScoreRecords.ts
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { scoreRecordApi } from '@/manager/services/scoreRecordApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import type { ScoreRecordType } from '@/types/api'
import type { ConsoleStatus } from '@/console/types'

const REFRESH_INTERVAL_MS = 5000

/** 記録帳の一覧と選択中の記録を管理する */
export function useScoreRecords() {
  const records = ref<ScoreRecordType[]>([])
  const selectedNumber = ref<number | null>(null)
  const status = ref<ConsoleStatus>('loading')
  const errorMessage = ref('')
  const actionError = ref('')
  const lastLoadedAt = ref(0)
  const autoRefresh = ref(true)

  let timer: ReturnType<typeof setInterval> | undefined
  let requestId = 0

  const selectedRecord = computed(
    () => records.value.find((record) => record.number === selectedNumber.value) ?? null
  )

  const handleError = (error: unknown) => {
    if (error instanceof ConnectionError) {
      status.value = 'offline'
      errorMessage.value = ''
    } else {
      status.value = 'error'
      errorMessage.value = error instanceof Error ? error.message : String(error)
    }
  }

  const refresh = async () => {
    const id = ++requestId
    try {
      const loaded = await scoreRecordApi.list()
      if (id !== requestId) return
      records.value = [...loaded].sort((a, b) => b.number - a.number)
      if (!records.value.some((record) => record.number === selectedNumber.value)) {
        selectedNumber.value = records.value[0]?.number ?? null
      }
      status.value = 'online'
      errorMessage.value = ''
      lastLoadedAt.value = Date.now()
    } catch (error) {
      if (id === requestId) handleError(error)
    }
  }

  const selectRecord = (number: number) => {
    selectedNumber.value = number
  }

  const removeRecord = async (number: number) => {
    actionError.value = ''
    try {
      await scoreRecordApi.remove(number)
      if (selectedNumber.value === number) selectedNumber.value = null
      await refresh()
    } catch (error) {
      actionError.value = error instanceof Error ? error.message : String(error)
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
  onBeforeUnmount(() => {
    requestId++
    stopTimer()
  })

  return {
    records,
    selectedNumber,
    selectedRecord,
    status,
    errorMessage,
    actionError,
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectRecord,
    removeRecord,
  }
}
