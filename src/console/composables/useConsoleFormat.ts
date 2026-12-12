// src/console/composables/useConsoleFormat.ts
// 現在の console 言語に追従する表示用フォーマット
import { computed } from 'vue'
import {
  formatDateTime,
  formatNumber,
  formatStreamId,
  formatTime,
  toIntlLocale,
} from '@/console/common/scripts/formatters'
import { useConsoleLocale } from '@/console/composables/useConsoleLocale'

export function useConsoleFormat() {
  const { locale } = useConsoleLocale()

  const formatNumberBound = (value: number) => formatNumber(value, locale.value)
  const formatDateTimeBound = (timestamp: number) => formatDateTime(timestamp, locale.value)
  const formatTimeBound = (timestamp: number) => formatTime(timestamp, locale.value)
  const formatStreamIdBound = (streamId: string) => formatStreamId(streamId, locale.value)
  const intlLocale = computed(() => toIntlLocale(locale.value))

  return {
    formatNumber: formatNumberBound,
    formatDateTime: formatDateTimeBound,
    formatTime: formatTimeBound,
    formatStreamId: formatStreamIdBound,
    intlLocale,
  }
}
