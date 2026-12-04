<!-- src/console/log/ScoreRecords/components/ScoreRecordList.vue -->
<template>
  <ul class="menu bg-base-200 rounded-box w-full gap-1">
    <li class="menu-title">記録一覧 ({{ records.length }})</li>
    <li v-if="records.length === 0" class="px-4 py-2 text-sm opacity-60">保存された記録はありません</li>
    <li v-for="record in records" :key="record.number">
      <div
        class="flex items-center justify-between gap-2"
        :class="{ 'menu-active': record.number === selectedNumber }"
        @click="emit('select', record.number)"
      >
        <span class="flex min-w-0 flex-col items-start">
          <span class="font-medium">第{{ record.number }}回：{{ record.title || '（タイトルなし）' }}</span>
          <span class="text-xs opacity-60">{{ formatDateTime(Date.parse(record.recordedAt)) }}</span>
        </span>
        <div class="tooltip tooltip-top" data-tip="この記録を削除">
          <button
            class="btn btn-ghost btn-xs btn-square"
            aria-label="この記録を削除"
            @click.stop="confirmRemove(record.number, record.title)"
          >
            <X class="h-3 w-3" />
          </button>
        </div>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import type { ScoreRecordType } from '@/types/api'
  import { formatDateTime } from '@/console/common/scripts/formatters'
  import { X } from '@lucide/vue'

  defineProps<{
    records: ScoreRecordType[]
    selectedNumber: number | null
  }>()

  const emit = defineEmits<{
    select: [number: number]
    remove: [number: number]
  }>()

  const confirmRemove = (number: number, title: string) => {
    if (window.confirm(`第${number}回「${title || '（タイトルなし）'}」を削除します。元に戻せません。よろしいですか?`)) {
      emit('remove', number)
    }
  }
</script>
