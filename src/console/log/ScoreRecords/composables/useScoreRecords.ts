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
  const actionError = ref('') // 修正・削除の失敗 (画面は残したまま、メッセージだけ出す)
  const saving = ref(false)
  const lastLoadedAt = ref(0)
  const autoRefresh = ref(true)

  let timer: ReturnType<typeof setInterval> | undefined
  let requestId = 0

  const selectedRecord = computed(() => records.value.find((record) => record.number === selectedNumber.value) ?? null)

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

  const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

  /** 記録のタイトル・概要を直す。成功したら true (得点やユーザーは変わらない) */
  const updateRecord = async (input: { number: number; title: string; description: string }): Promise<boolean> => {
    saving.value = true
    actionError.value = ''
    try {
      const updated = await scoreRecordApi.update(input)
      records.value = records.value.map((record) => (record.number === updated.number ? updated : record))
      return true
    } catch (error) {
      actionError.value = messageOf(error)
      return false
    } finally {
      saving.value = false
    }
  }

  /** 記録を削除する。通し番号は再利用されない */
  const deleteRecord = async (number: number): Promise<boolean> => {
    actionError.value = ''
    try {
      await scoreRecordApi.remove(number)
      records.value = records.value.filter((record) => record.number !== number)
      if (selectedNumber.value === number) selectedNumber.value = records.value[0]?.number ?? null
      return true
    } catch (error) {
      actionError.value = messageOf(error)
      return false
    } finally {
      await refresh()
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
    saving,
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectRecord,
    updateRecord,
    deleteRecord,
  }
}
