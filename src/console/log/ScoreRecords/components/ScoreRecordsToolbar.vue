<!-- src/console/log/ScoreRecords/components/ScoreRecordsToolbar.vue -->
<template>
  <div class="flex flex-wrap items-center justify-end gap-3 px-4 pt-3">
    <span v-if="status === 'error'" class="badge badge-error">{{ t('common.toolbar.error') }}</span>
    <span v-if="lastLoadedAt" class="hidden text-xs opacity-60 sm:inline">{{
      t('common.toolbar.updatedAt', { time: formatTime(lastLoadedAt) })
    }}</span>
    <label class="label cursor-pointer gap-2 text-sm">
      <input
        :checked="autoRefresh"
        type="checkbox"
        class="toggle toggle-sm toggle-primary"
        @change="emit('update:autoRefresh', ($event.target as HTMLInputElement).checked)"
      />
      {{ t('common.toolbar.autoRefresh') }}
    </label>
    <button class="btn btn-sm btn-neutral" @click="emit('refresh')">{{ t('common.toolbar.refresh') }}</button>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { formatTime } from '@/console/common/scripts/formatters'
  import type { ConsoleStatus } from '@/console/types'

  const { t } = useI18n()

  defineProps<{
    status: ConsoleStatus
    lastLoadedAt: number
    autoRefresh: boolean
  }>()

  const emit = defineEmits<{
    'update:autoRefresh': [value: boolean]
    refresh: []
  }>()
</script>
