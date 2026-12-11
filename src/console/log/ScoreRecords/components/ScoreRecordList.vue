<!-- src/console/log/ScoreRecords/components/ScoreRecordList.vue -->
<!-- カレンダーで選んだ日の記録一覧 -->
<template>
  <RecordMenuList
    :title="t('scoreRecords.list.title', { count: records.length })"
    :emptyText="t('scoreRecords.list.empty')"
    :items="records"
    :itemKey="(record) => record.number"
    :isActive="(record) => record.number === selectedNumber"
    @select="emit('select', $event.number)"
  >
    <template #item="{ item }">
      <span class="font-medium">
        {{
          t('scoreRecords.record.heading', {
            number: item.number,
            title: item.title || t('scoreRecords.record.untitled'),
          })
        }}
      </span>
      <span class="text-xs opacity-60">{{ formatDateTime(Date.parse(item.recordedAt)) }}</span>
    </template>
    <template #actions="{ item }">
      <RowActionButton :label="t('scoreRecords.record.editTitle')" @click="emit('edit', item)">
        <Pencil class="h-3 w-3" />
      </RowActionButton>
      <RowActionButton :label="t('scoreRecords.record.deleteTooltip')" danger @click="emit('remove', item)">
        <Trash2 class="h-3 w-3" />
      </RowActionButton>
    </template>
  </RecordMenuList>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Pencil, Trash2 } from '@lucide/vue'
  import type { ScoreRecordType } from '@/types/api'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import RecordMenuList from '@/console/common/components/RecordMenuList.vue'
  import RowActionButton from '@/console/common/components/RowActionButton.vue'

  const { t } = useI18n()
  const { formatDateTime } = useConsoleFormat()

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
