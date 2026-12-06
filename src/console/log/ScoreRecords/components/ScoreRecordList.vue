<template>
  <ul class="menu bg-base-200 rounded-box w-full gap-1">
    <li class="menu-title">{{ t('scoreRecords.list.title', { count: records.length }) }}</li>
    <li v-if="records.length === 0" class="px-4 py-2 text-sm opacity-60">{{ t('scoreRecords.list.empty') }}</li>
    <li v-for="record in records" :key="record.number">
      <div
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
        <div class="flex shrink-0 gap-1">
          <div class="tooltip tooltip-top" :data-tip="t('scoreRecords.record.editTitle')">
            <button
              class="btn btn-ghost btn-xs btn-square"
              :aria-label="t('scoreRecords.record.editTitle')"
              @click.stop="emit('edit', record)"
            >
              <Pencil class="h-3 w-3" />
            </button>
          </div>
          <div class="tooltip tooltip-top" :data-tip="t('scoreRecords.record.deleteTooltip')">
            <button
              class="btn btn-ghost btn-xs btn-square text-error"
              :aria-label="t('scoreRecords.record.deleteTooltip')"
              @click.stop="emit('remove', record)"
            >
              <Trash2 class="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { ScoreRecordType } from '@/types/api'
  import { formatDateTime } from '@/console/common/scripts/formatters'
  import { Pencil, Trash2 } from '@lucide/vue'

  const { t } = useI18n()

  defineProps<{
    records: ScoreRecordType[]
    selectedNumber: number | null
  }>()

  const emit = defineEmits<{
    select: [number: number]
    edit: [record: ScoreRecordType]
    remove: [record: ScoreRecordType]
  }>()
</script>
