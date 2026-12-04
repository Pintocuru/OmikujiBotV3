<!-- src/console/log/ScoreRecords/components/ScoreRecordList.vue -->
<template>
  <ul class="menu bg-base-200 rounded-box w-full gap-1">
    <li class="menu-title">{{ scoreRecordsMessages.list.title(records.length) }}</li>
    <li v-if="records.length === 0" class="px-4 py-2 text-sm opacity-60">{{ scoreRecordsMessages.list.empty }}</li>
    <li v-for="record in records" :key="record.number">
      <button
        type="button"
        class="flex items-center justify-between gap-2"
        :class="{ 'menu-active': record.number === selectedNumber }"
        @click="emit('select', record.number)"
      >
        <span class="flex min-w-0 flex-col items-start">
          <span class="font-medium">{{ scoreRecordsMessages.record.heading(record.number, record.title) }}</span>
          <span class="text-xs opacity-60">{{ formatDateTime(Date.parse(record.recordedAt)) }}</span>
        </span>
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import type { ScoreRecordType } from '@/types/api'
  import { formatDateTime } from '@/console/common/scripts/formatters'
  import { scoreRecordsMessages } from '../maps/ScoreRecordsMessageMap'

  defineProps<{
    records: ScoreRecordType[]
    selectedNumber: number | null
  }>()

  const emit = defineEmits<{
    select: [number: number]
  }>()
</script>
