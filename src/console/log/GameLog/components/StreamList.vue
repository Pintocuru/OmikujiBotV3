<!-- src/console/log/GameLog/components/StreamList.vue -->
<template>
  <ul class="menu bg-base-200 rounded-box w-full gap-1">
    <li class="menu-title">{{ t('gameLog.streams.title', { count: streams.length }) }}</li>
    <li v-if="streams.length === 0" class="px-4 py-2 text-sm opacity-60">{{ t('gameLog.streams.empty') }}</li>
    <li v-for="stream in streams" :key="stream.streamId">
      <div
        class="flex items-center justify-between gap-2"
        :class="{ 'menu-active': stream.streamId === selectedStreamId }"
        @click="emit('select', stream.streamId)"
      >
        <span class="flex flex-col items-start">
          <span class="font-medium">{{ formatStreamId(stream.streamId) }}</span>
          <span class="text-xs opacity-60">
            {{ t('common.toolbar.updatedAt', { time: formatDateTime(stream.updatedAt) }) }}
          </span>
        </span>
        <div class="tooltip tooltip-top" :data-tip="t('gameLog.streams.deleteTooltip')">
          <button
            class="btn btn-ghost btn-xs btn-square"
            :aria-label="t('gameLog.streams.deleteTooltip')"
            @click.stop="confirmRemove(stream.streamId)"
          >
            <X class="w-3 h-3" />
          </button>
        </div>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { GameStateListItemType } from '@/types/api'
  import { formatDateTime } from '@/console/common/scripts/formatters'
  import { formatStreamId } from '../scripts/summarizeState'
  import { X } from '@lucide/vue'

  const { t } = useI18n()
  const props = defineProps<{
    streams: GameStateListItemType[]
    selectedStreamId: string | null
  }>()

  const emit = defineEmits<{
    select: [streamId: string]
    remove: [streamId: string]
  }>()

  const confirmRemove = (streamId: string) => {
    const stream = formatStreamId(streamId)
    if (window.confirm(t('gameLog.streams.deleteConfirm', { stream }))) emit('remove', streamId)
  }
</script>
