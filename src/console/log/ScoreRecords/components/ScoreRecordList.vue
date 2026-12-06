<!-- src/console/log/ScoreRecords/components/ScoreRecordList.vue -->
<template>
  <ul class="menu bg-base-200 rounded-box w-full gap-1">
    <li class="menu-title">{{ t('scoreRecords.list.title', { count: records.length }) }}</li>
    <li v-if="records.length === 0" class="px-4 py-2 text-sm opacity-60">{{ t('scoreRecords.list.empty') }}</li>
    <li v-for="record in records" :key="record.number">
      <button
        type="button"
        class="flex items-center justify-between gap-2"
        :class="{ 'menu-active': record.number === selectedNumber }"
        @click="emit('select', record.number)"
      >
        <span class="flex min-w-0 flex-col items-start">
          <span class="font-medium">{{
            t('scoreRecords.record.heading', {
              number: record.number,
              title: record.title || t('scoreRecords.record.untitled'),
            })
          }}</span>
          <span class="text-xs opacity-60">{{ formatDateTime(Date.parse(record.recordedAt)) }}</span>
        </span>
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { ScoreRecordType } from '@/types/api'
  import { formatDateTime } from '@/console/common/scripts/formatters'

  const { t } = useI18n()

  defineProps<{
    records: ScoreRecordType[]
    selectedNumber: number | null
  }>()

  const emit = defineEmits<{
    select: [number: number]
  }>()
</script>
