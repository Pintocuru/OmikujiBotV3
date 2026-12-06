// src/console/log/ScoreRecords/composables/useScoreRecords.ts
import { computed, ref } from 'vue'
import { scoreRecordApi } from '@/manager/services/scoreRecordApi'
import type { ScoreRecordType, UpdateScoreRecordRequestType } from '@/types/api'
import { dateKeyFromRecordedAt } from '@/console/common/scripts/recordDate'
import { errorMessageOf, useConsoleRefresh } from '@/console/common/composables/useConsoleRefresh'

const REFRESH_INTERVAL_MS = 5000

/** 記録帳の一覧と選択中の記録を管理する */
export function useScoreRecords() {
  const records = ref<ScoreRecordType[]>([])
  const selectedDate = ref<string | null>(null) // カレンダーで選んだ日付 'YYYY-MM-DD'
  const selectedNumber = ref<number | null>(null)
  const actionError = ref('') // 修正・削除の失敗 (画面は残したまま、メッセージだけ出す)
  const saving = ref(false)

  // 記録がある日付 (records の並び順 = 番号の降順で、先頭が最新記録の日付)
  const recordDates = computed(() => {
    const dates: string[] = []
    for (const record of records.value) {
      const date = dateKeyFromRecordedAt(record.recordedAt)
      if (date && !dates.includes(date)) dates.push(date)
    }
    return dates
  })
  // 選んだ日付の記録だけ (並び順は records のまま)
  const visibleRecords = computed(() =>
    records.value.filter((record) => dateKeyFromRecordedAt(record.recordedAt) === selectedDate.value)
  )

  const selectedRecord = computed(() => records.value.find((record) => record.number === selectedNumber.value) ?? null)

  /**
   * 選択を整える
   * - 選択中の日付が記録を持たなくなったら、最新記録の日付へ移る
   * - 選択中の記録が、選択中の日付の中になければ、その日の最新 (番号が最大) の記録にする
   */
  const syncSelection = () => {
    if (!selectedDate.value || !recordDates.value.includes(selectedDate.value)) {
      selectedDate.value = recordDates.value[0] ?? null
    }
    if (!visibleRecords.value.some((record) => record.number === selectedNumber.value)) {
      selectedNumber.value = visibleRecords.value[0]?.number ?? null
    }
  }

  const { status, errorMessage, lastLoadedAt, autoRefresh, refresh } = useConsoleRefresh({
    intervalMs: REFRESH_INTERVAL_MS,
    load: async (isStale) => {
      const loaded = await scoreRecordApi.list()
      if (isStale()) return false
      records.value = [...loaded].sort((a, b) => b.number - a.number)
      syncSelection()
    },
  })

  const selectRecord = (number: number) => {
    selectedNumber.value = number
  }

  /** カレンダーで日付を選ぶ。その日の最新の記録を選ぶ */
  const selectDate = (date: string) => {
    selectedDate.value = date
    selectedNumber.value = visibleRecords.value[0]?.number ?? null
  }

  /** 記録のタイトル・概要・得点を直す。成功したら true (通し番号や記録日時は変わらない) */
  const updateRecord = async (input: UpdateScoreRecordRequestType): Promise<boolean> => {
    saving.value = true
    actionError.value = ''
    try {
      const updated = await scoreRecordApi.update(input)
      records.value = records.value.map((record) => (record.number === updated.number ? updated : record))
      return true
    } catch (error) {
      actionError.value = errorMessageOf(error)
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
      syncSelection()
      return true
    } catch (error) {
      actionError.value = errorMessageOf(error)
      return false
    } finally {
      await refresh()
    }
  }

  return {
    records,
    recordDates,
    visibleRecords,
    selectedDate,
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
    selectDate,
    updateRecord,
    deleteRecord,
  }
}
